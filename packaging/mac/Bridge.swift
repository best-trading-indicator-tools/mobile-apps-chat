import AppKit
import ServiceManagement
import SwiftUI

struct Capabilities: Codable {
    let images: Bool
    let web: Bool
}
struct Assistant: Codable, Identifiable {
    let provider: String
    let model: String?
    let capabilities: Capabilities?
    let issue: String?
    let signIn: Bool?
    var id: String { provider }
    var name: String { Self.labels[provider] ?? provider }
    static let labels = ["openai": "Codex", "anthropic": "Claude Code", "grok": "Grok Build", "gemini": "Antigravity", "deepseek": "DeepSeek · Ollama"]
    static let accounts = ["anthropic": "Claude", "grok": "Grok", "gemini": "Google", "openai": "ChatGPT"]
    static let signInHosts = ["anthropic": ["claude.com", "claude.ai", "anthropic.com"], "grok": ["x.ai", "grok.com"], "gemini": ["google.com"]]
    static let setup = ["openai": "https://developers.openai.com/codex/cli/", "anthropic": "https://code.claude.com/docs/en/setup", "grok": "https://docs.x.ai/build/overview", "gemini": "https://antigravity.google/docs/install", "deepseek": "https://ollama.com/download"]
}
private struct Event: Decodable {
    let type: String
    let agents: [Assistant]?
    let provider, model, id, message, nonce, state, url, kind: String?
    let until: Double?
    let capabilities: Capabilities?
}
struct Approval {
    let id: String
    let message: String
    let kind: String?
}
final class Bridge: ObservableObject {
    @Published var onboarded = UserDefaults.standard.bool(forKey: "introSeen")
    @Published var agents: [Assistant] = []
    @Published var selected = UserDefaults.standard.string(forKey: "assistant") ?? "openai"
    @Published var paired: String?
    @Published var capabilities: Capabilities?
    @Published var ready = false
    @Published var scanned = false
    @Published var failure: String?
    @Published var notice: String?
    @Published var approval: Approval?
    @Published var signingIn: String?
    @Published var signInLink: URL?
    @Published var signInError: String?
    @Published var trustedUntil: Date?
    @Published var loginStatus = SMAppService.mainApp.status
    var showPanel: (() -> Void)?
    var onPair: (() -> Void)?
    private var process: Process?
    private var input: FileHandle?
    private var requestID = UUID()
    var chosen: Assistant? { agents.first(where: { $0.provider == selected }) }
    func start() {
        stop()
        failure = nil; notice = nil; ready = false; scanned = false; paired = nil; capabilities = nil; approval = nil
        signingIn = nil; signInLink = nil; signInError = nil; trustedUntil = nil
        guard let resources = Bundle.main.resourceURL else { failure = "Missing app resources."; return }
        let proc = Process(), commands = Pipe(), events = Pipe()
        proc.executableURL = Bundle.main.bundleURL.appendingPathComponent("Contents/Helpers/node")
        proc.arguments = [resources.appendingPathComponent("desktop.mjs").path]
        var env = ProcessInfo.processInfo.environment
        // No provider secrets or NODE_OPTIONS are needed to launch the bundled runtime.
        for key in ["NODE_OPTIONS","NODE_PATH","ANTHROPIC_API_KEY","ANTHROPIC_AUTH_TOKEN","OPENAI_API_KEY","XAI_API_KEY","GEMINI_API_KEY","GOOGLE_API_KEY","GOOGLE_APPLICATION_CREDENTIALS","GOOGLE_GENAI_USE_VERTEXAI"] { env.removeValue(forKey: key) }
        proc.environment = env
        proc.standardInput = commands; proc.standardOutput = events; proc.standardError = FileHandle.nullDevice
        let id = UUID(); requestID = id
        proc.terminationHandler = { [weak self] _ in
            DispatchQueue.main.async {
                guard let self, self.requestID == id else { return }
                self.ready = false; self.paired = nil; self.approval = nil; self.signingIn = nil; self.signInLink = nil; self.trustedUntil = nil
                if self.failure == nil { self.failure = "The local connection stopped. Start it again to reconnect." }
            }
        }
        do { try proc.run() }
        catch { failure = "The connector could not launch. Reinstall Sauce Connect and try again."; return }
        process = proc; input = commands.fileHandleForWriting
        let output = events.fileHandleForReading
        DispatchQueue.global(qos: .utility).async { [weak self] in
            var buffer = Data()
            while true {
                let chunk = output.availableData
                if chunk.isEmpty { break }
                buffer.append(chunk)
                while let newline = buffer.firstIndex(of: 10) {
                    let line = Data(buffer[..<newline]); buffer.removeSubrange(...newline)
                    if let event = try? JSONDecoder().decode(Event.self, from: line) {
                        DispatchQueue.main.async { [weak self] in
                            if self?.requestID == id { self?.receive(event) }
                        }
                    }
                }
            }
        }
    }
    private func receive(_ event: Event) {
        switch event.type {
        case "ready": ready = true; failure = nil
        case "handoff":
            if let provider = event.provider, Assistant.labels[provider] != nil, let nonce = event.nonce,
               nonce.range(of:"^[a-f0-9]{64}$",options:.regularExpression) != nil {
                NSWorkspace.shared.open(URL(string:"https://gimmethesauce.com/connect?assistant=" + provider + "#connect-mac=" + nonce)!)
            }
        case "assistants":
            agents = event.agents ?? []; scanned = true
            if UserDefaults.standard.string(forKey: "assistant") == nil,
               chosen?.model == nil, let first = agents.first(where: { $0.model != nil }) {
                selected = first.provider
            }
        case "pairing":
            paired = event.provider; capabilities = event.capabilities; notice = nil
            if let provider = paired {
                if UserDefaults.standard.string(forKey: "assistant") == nil { select(provider) }
                completeIntro()
                onPair?()
            }
        case "approval":
            if let id = event.id, let message = event.message { approval = Approval(id: id, message: message, kind: event.kind); showPanel?() }
        case "trust": trustedUntil = event.until.map { Date(timeIntervalSince1970: $0 / 1000) }
        case "dismiss": if approval?.id == event.id { approval = nil }
        case "signIn": receiveSignIn(event)
        case "signInNeeded":
            if let provider = event.provider, Assistant.labels[provider] != nil { select(provider) }
            showPanel?()
        case "error": failure = event.message
        default: break
        }
    }
    private func receiveSignIn(_ event: Event) {
        switch event.state ?? "" {
        case "started": signingIn = event.provider; signInLink = nil; signInError = nil
        case "browser":
            // Only the provider's own sign-in pages may be opened from here.
            if let raw = event.url, let url = URL(string: raw), url.scheme == "https", let host = url.host,
               let provider = event.provider, let hosts = Assistant.signInHosts[provider],
               hosts.contains(where: { host == $0 || host.hasSuffix("." + $0) }) {
                signInLink = url
            }
        case "hint": signInError = event.message
        case "done": signingIn = nil; signInLink = nil; signInError = nil; scanned = false; showPanel?()
        case "cancelled": signingIn = nil; signInLink = nil
        default:
            signingIn = nil; signInLink = nil
            signInError = event.message ?? "Sign-in did not finish. Try again."
            showPanel?()
        }
    }
    func signIn() {
        guard signingIn == nil else { return }
        signingIn = selected; signInLink = nil; signInError = nil
        send(["type": "signIn", "provider": selected])
    }
    func submitSignInCode(_ code: String) {
        let trimmed = code.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        signInError = nil
        send(["type": "signInCode", "code": trimmed])
    }
    func cancelSignIn() { send(["type": "cancelSignIn"]) }
    func select(_ provider: String) { selected = provider; UserDefaults.standard.set(provider, forKey: "assistant") }
    func completeIntro() { onboarded = true; UserDefaults.standard.set(true, forKey: "introSeen") }
    func send(_ data: [String: Any]) {
        guard let input, let json = try? JSONSerialization.data(withJSONObject: data) else { return }
        do { try input.write(contentsOf: json + Data([10])) }
        catch { failure = "The local connection stopped. Try again." }
    }
    func decide(_ allow: Bool, minutes: Int = 0) {
        guard let approval else { return }
        send(["type":"decision", "id":approval.id, "allow":allow, "minutes":minutes]); self.approval = nil
    }
    func stopTrust() { send(["type":"revokeTrust"]) }
    func scan() { scanned = false; send(["type":"scan"]) }
    func stop() {
        requestID = UUID(); try? input?.close(); input = nil
        if let proc = process, proc.isRunning { proc.terminate() }; process = nil
    }
    func openSauce(connect: Bool = false) {
        if connect { send(["type":"connect","provider":selected]) }
        else { NSWorkspace.shared.open(URL(string:"https://gimmethesauce.com/start")!) }
    }
    func toggleLogin(_ enabled: Bool) {
        do { if enabled { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() } }
        catch { notice = "Move Sauce Connect to Applications, then check Login Items in System Settings." }
        loginStatus = SMAppService.mainApp.status
        if loginStatus == .requiresApproval { notice = "Allow Sauce Connect in System Settings → Login Items." }
    }
}
