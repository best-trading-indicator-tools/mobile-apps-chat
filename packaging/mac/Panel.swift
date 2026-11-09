import AppKit
import SwiftUI
import ServiceManagement

enum Ink {
    static let bg = Color(red: 0.074, green: 0.074, blue: 0.083)
    static let panel = Color(red: 0.11, green: 0.11, blue: 0.125)
    static let text = Color(red: 0.97, green: 0.95, blue: 0.91)
    static let muted = Color(red: 0.70, green: 0.69, blue: 0.69)
    static let orange = Color(red: 1, green: 0.416, blue: 0.169)
}
struct MainAction: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.font(.system(size:14,weight:.semibold)).frame(maxWidth:.infinity,minHeight:39)
            .foregroundColor(.black).background(configuration.isPressed ? Ink.orange.opacity(0.86) : Ink.orange)
            .clipShape(RoundedRectangle(cornerRadius:8))
    }
}
private struct WindowDragArea: NSViewRepresentable {
    final class DragView: NSView {
        private var grabPoint: NSPoint?
        override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
        override func mouseDown(with event: NSEvent) { grabPoint = event.locationInWindow }
        override func mouseDragged(with event: NSEvent) {
            guard let window, let grabPoint else { return }
            let cursor = window.convertPoint(toScreen: event.locationInWindow)
            window.setFrameOrigin(NSPoint(x: cursor.x - grabPoint.x, y: cursor.y - grabPoint.y))
        }
        override func mouseUp(with event: NSEvent) { grabPoint = nil }
    }
    func makeNSView(context: Context) -> DragView { DragView() }
    func updateNSView(_ view: DragView, context: Context) {}
}
struct Panel: View {
    @ObservedObject var bridge: Bridge
    @State private var pickerOpen = false
    @State private var signInCode = ""
    @AppStorage("replyTrustHours") private var trustHours = 8
    var checkUpdates: (() -> Void)?
    var onResize: (CGSize) -> Void
    var body: some View {
        VStack(alignment:.leading,spacing:15) {
            HStack(spacing:10) {
                HStack(spacing: 10) {
                    if let path = Bundle.main.path(forResource:"brand",ofType:"png"), let icon = NSImage(contentsOfFile:path) {
                        Image(nsImage:icon).resizable().frame(width:35,height:35).clipShape(RoundedRectangle(cornerRadius:8))
                    }
                    Text("Sauce Connect").font(.system(size:21,weight:.semibold))
                    Spacer()
                }
                .overlay { WindowDragArea().accessibilityHidden(true) }
                Menu {
                    if let checkUpdates { Button("Check for updates…",action:checkUpdates) }
                    Button("How Sauce Connect works") { bridge.onboarded = false }
                    if bridge.paired != nil { Button("Disconnect from Sauce") { bridge.send(["type":"disconnect"]) } }
                    Divider()
                    Button("Quit Sauce Connect") { NSApp.terminate(nil) }
                } label: { Image(systemName:"gearshape").font(.system(size:16)) }
                .menuStyle(.borderlessButton).menuIndicator(.hidden).fixedSize().accessibilityLabel("Settings")
            }
            if let approval = bridge.approval, approval.kind == "reply" {
                replyApproval(approval)
            } else if let approval = bridge.approval {
                Text(approval.message.hasPrefix("Pair ") ? "Allow this connection?" : "Allow this Claude reply?").font(.headline)
                Text(approval.message).font(.body).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
                Button("Allow") { bridge.decide(true) }.buttonStyle(MainAction())
                Button("Decline") { bridge.decide(false) }.buttonStyle(.link)
            } else if !bridge.onboarded {
                introduction
            } else if let failure = bridge.failure {
                Text("Connection paused").font(.headline)
                Text(failure).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
                Button("Retry connection") { bridge.start() }.buttonStyle(MainAction())
            } else {
                connection
            }
        }
        .frame(width:310,alignment:.leading).padding(20)
        .fixedSize(horizontal: true, vertical: true)
        .onGeometryChange(for: CGSize.self, of: { $0.size }, action: onResize)
        .foregroundColor(Ink.text).background(Ink.bg).preferredColorScheme(.dark)
    }
    private var introduction: some View {
        VStack(alignment:.leading,spacing:12) {
            Divider()
            Text("Use the AI on your Mac").font(.system(size:22,weight:.semibold))
            Text("Chat with Sauce mentors using an assistant you’re already signed in to. Sauce Connect lets the website reach that assistant on this Mac.")
                .foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
            Label("You choose the assistant and approve the connection.",systemImage:"checkmark.shield")
                .font(.system(size:12)).fixedSize(horizontal:false,vertical:true)
            Button("Choose my assistant") { bridge.completeIntro() }.buttonStyle(MainAction()).padding(.top,3)
        }
    }
    private func replyApproval(_ approval: Approval) -> some View {
        let hours = [1, 8, 24].contains(trustHours) ? trustHours : 8
        return VStack(alignment:.leading,spacing:12) {
            Text("Allow Claude replies?").font(.headline)
            Text(approval.message).font(.body).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
            Picker("Allow for",selection:$trustHours) {
                Text("1 hour").tag(1); Text("8 hours").tag(8); Text("24 hours").tag(24)
            }.pickerStyle(.segmented).labelsHidden().accessibilityLabel("How long to allow replies")
            Text("Sauce can run Claude Code replies on this Mac without asking until then. Disconnecting, pairing again or quitting stops it.")
                .font(.system(size:12)).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
            Button("Allow for " + (hours == 1 ? "1 hour" : String(hours) + " hours")) { bridge.decide(true, minutes: hours * 60) }.buttonStyle(MainAction())
            HStack {
                Button("Only this reply") { bridge.decide(true) }.buttonStyle(.link)
                Spacer()
                Button("Decline") { bridge.decide(false) }.buttonStyle(.link)
            }.font(.system(size:12))
        }
    }
    private var account: String { Assistant.accounts[bridge.selected] ?? "your account" }
    private var signingIn: some View {
        VStack(alignment:.leading,spacing:10) {
            HStack(spacing:8) {
                ProgressView().controlSize(.small)
                Text("Finish signing in to \(account) in your browser.").font(.system(size:13,weight:.medium))
            }
            if let link = bridge.signInLink {
                Link("Browser didn’t open? Open the sign-in page ↗",destination:link).font(.system(size:12))
            }
            // Only Claude Code accepts a pasted code; the other CLIs finish in the browser.
            if bridge.signInLink != nil && bridge.signingIn == "anthropic" {
                Text("If the page shows a code, paste it here.").font(.system(size:12)).foregroundColor(Ink.muted)
                HStack(spacing:8) {
                    TextField("Sign-in code",text:$signInCode).textFieldStyle(.roundedBorder).font(.system(size:12))
                        .onSubmit { bridge.submitSignInCode(signInCode) }
                        .accessibilityLabel("Sign-in code from the Claude page")
                    Button("Submit") { bridge.submitSignInCode(signInCode) }
                        .disabled(signInCode.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)
                }
            }
            if let error = bridge.signInError {
                Text(error).font(.system(size:12)).foregroundColor(Ink.orange).fixedSize(horizontal:false,vertical:true)
            }
            Button("Cancel") { bridge.cancelSignIn() }.buttonStyle(.link).font(.system(size:12))
        }
    }
    private var connection: some View {
        let linked = bridge.paired != nil
        let selectedLinked = linked && bridge.paired == bridge.selected
        return VStack(alignment:.leading,spacing:13) {
            HStack(spacing:8) {
                Circle().fill(linked ? Color.green : Ink.muted).frame(width:8,height:8)
                Text(linked ? (selectedLinked ? "Connected to Sauce" : "Connected · " + (Assistant.labels[bridge.paired ?? ""] ?? "Sauce")) : bridge.ready ? "Ready to connect" : "Starting Sauce Connect…").font(.system(size:14,weight:.semibold))
            }
            Text("gimmethesauce.com").font(.system(size:12)).foregroundColor(Ink.muted).padding(.leading,16)
            Divider()
            VStack(alignment:.leading,spacing:6) {
                Text("Assistant").font(.system(size:12,weight:.medium)).foregroundColor(Ink.muted)
                Button {
                    pickerOpen.toggle()
                } label: {
                    HStack(spacing:9) {
                        Image(systemName:"terminal").font(.system(size:14))
                        Text(Assistant.labels[bridge.selected] ?? "Assistant").font(.system(size:14,weight:.semibold))
                        Spacer()
                        Text("Change assistant").font(.system(size:12,weight:.medium)).foregroundColor(Ink.orange)
                        Image(systemName:pickerOpen ? "chevron.up" : "chevron.down").font(.system(size:11,weight:.bold)).foregroundColor(Ink.orange)
                    }.padding(.horizontal,12).frame(maxWidth:.infinity,minHeight:40)
                        .background(RoundedRectangle(cornerRadius:8).fill(Ink.panel))
                        .overlay(RoundedRectangle(cornerRadius:8).stroke(pickerOpen ? Ink.orange : Color(white:0.40),lineWidth:1))
                        .contentShape(Rectangle())
                }.buttonStyle(.plain)
                    .accessibilityLabel("Change assistant, currently " + (Assistant.labels[bridge.selected] ?? "none"))
                    .accessibilityValue(pickerOpen ? "Expanded" : "Collapsed")
                if pickerOpen {
                    VStack(spacing:1) {
                        ForEach(["openai","anthropic","grok","gemini","deepseek"],id:\.self) { id in
                            Button {
                                bridge.select(id); pickerOpen = false
                            } label: {
                                HStack {
                                    Text(Assistant.labels[id]!).font(.system(size:13))
                                    Spacer()
                                    if id == bridge.selected { Image(systemName:"checkmark").foregroundColor(Ink.orange) }
                                }.padding(.horizontal,12).frame(maxWidth:.infinity,minHeight:30)
                                    .background(id == bridge.selected ? Color(white:0.19) : Ink.panel)
                                    .contentShape(Rectangle())
                            }.buttonStyle(.plain)
                              .accessibilityValue(id == bridge.selected ? "Selected" : "")
                        }
                    }.clipShape(RoundedRectangle(cornerRadius:8))
                      .overlay(RoundedRectangle(cornerRadius:8).stroke(Color(white:0.31),lineWidth:1))
                      .onExitCommand { pickerOpen = false }
                }
            }
            if let capabilities = selectedLinked ? bridge.capabilities : bridge.chosen?.capabilities {
                HStack(spacing:11) {
                    if capabilities.images {
                        Label("Images",systemImage:"photo"); Label("Video frames",systemImage:"film")
                    }
                    if capabilities.web { Label("Web search",systemImage:"globe") }
                    if !capabilities.web && !capabilities.images { Label("Text",systemImage:"text.bubble") }
                }.font(.system(size:11)).foregroundColor(Ink.muted)
            }
            if selectedLinked {
                if let until = bridge.trustedUntil, until > Date() {
                    HStack(spacing:6) {
                        Image(systemName:"checkmark.shield")
                        Text("Replies allowed until " + until.formatted(date:.omitted,time:.shortened))
                        Spacer()
                        Button("Stop") { bridge.stopTrust() }.buttonStyle(.link)
                    }.font(.system(size:12)).foregroundColor(Ink.muted)
                }
                Button { bridge.openSauce() } label: { Label("Open Sauce",systemImage:"arrow.up.right") }.buttonStyle(MainAction())
            } else if bridge.signingIn != nil && bridge.signingIn == bridge.selected {
                signingIn
            } else if !bridge.ready || !bridge.scanned {
                HStack { ProgressView().controlSize(.small); Text("Checking installed assistants…").font(.caption) }
            } else if bridge.chosen?.model != nil {
                Text("Allow Sauce to send your chats and attachments to this assistant. You can disconnect anytime.")
                    .font(.system(size:12)).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
                Button("Connect " + (Assistant.labels[bridge.selected] ?? "assistant")) { bridge.openSauce(connect:true) }.buttonStyle(MainAction())
            } else if bridge.chosen?.signIn == true {
                Text("\(Assistant.labels[bridge.selected] ?? "This assistant") is installed but signed out. Sign in with the \(account) account you pay for. Sauce uses your subscription, not an API key.")
                    .font(.system(size:12)).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true)
                if let error = bridge.signInError {
                    Text(error).font(.system(size:12)).foregroundColor(Ink.orange).fixedSize(horizontal:false,vertical:true)
                }
                Button("Sign in to \(account)") { signInCode = ""; bridge.signIn() }.buttonStyle(MainAction())
                HStack { Spacer(); Button("Check again") { bridge.scan() }.buttonStyle(.link) }.font(.system(size:12))
            } else {
                Text(bridge.chosen?.issue ?? "Install this assistant and sign in, then check again.").font(.system(size:12)).foregroundColor(Ink.muted)
                    .fixedSize(horizontal:false,vertical:true)
                HStack {
                    if let setup = Assistant.setup[bridge.selected] { Link("Set up assistant ↗",destination:URL(string:setup)!) }
                    Spacer(); Button("Check again") { bridge.scan() }.buttonStyle(.link)
                }.font(.system(size:12))
            }
            Divider()
            Toggle("Launch at login",isOn:Binding(get:{ bridge.loginStatus == .enabled || bridge.loginStatus == .requiresApproval },set:{bridge.toggleLogin($0)}))
                .toggleStyle(.switch).controlSize(.small).font(.system(size:13)).foregroundColor(Ink.muted)
            if let notice = bridge.notice { Text(notice).font(.caption).foregroundColor(Ink.muted).fixedSize(horizontal:false,vertical:true) }
        }
    }
}
