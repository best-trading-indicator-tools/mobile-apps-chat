import AppKit
import SwiftUI
#if canImport(Sparkle)
import Sparkle
#endif

final class App: NSObject, NSApplicationDelegate, NSWindowDelegate {
    private let bridge = Bridge()
    private let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 350, height: 360),
                                  styleMask: [.titled, .closable, .miniaturizable],
                                  backing: .buffered, defer: true)
    private var status: NSStatusItem!
    #if canImport(Sparkle)
    private var updater: SPUStandardUpdaterController?
    #endif
    func applicationDidFinishLaunching(_ notification: Notification) {
        status = NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        if let path = Bundle.main.path(forResource:"brand",ofType:"png"), let source = NSImage(contentsOfFile:path) {
            // Only the cream letter becomes the menu-bar template, adapting to light or dark wallpaper.
            if let tiff = source.tiffRepresentation, let raster = NSBitmapImageRep(data:tiff),
               let template = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:32,pixelsHigh:32,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0) {
                for y in 0..<32 { for x in 0..<32 {
                    let v = raster.colorAt(x:x*raster.pixelsWide/32,y:y*raster.pixelsHigh/32)?.usingColorSpace(.deviceRGB)?.redComponent ?? 0
                    template.setColor(NSColor(white:0,alpha:v),atX:x,y:y)
                }}
                let icon = NSImage(size:NSSize(width:18,height:18)); icon.addRepresentation(template); icon.isTemplate = true
                status.button?.image = icon
            }
        }
        if status.button?.image == nil {status.button?.title = "G"}
        status.button?.toolTip = "Sauce Connect"; status.button?.setAccessibilityLabel("Sauce Connect")
        status.button?.target = self; status.button?.action = #selector(toggle)
        var check: (() -> Void)?
        #if canImport(Sparkle)
        if Bundle.main.object(forInfoDictionaryKey:"SUPublicEDKey") is String {
            let controller = SPUStandardUpdaterController(startingUpdater:true,updaterDelegate:nil,userDriverDelegate:nil)
            updater = controller; check = { controller.checkForUpdates(nil) }
        }
        #endif
        let panel = Panel(bridge: bridge, checkUpdates: check, onResize: { [weak self] size in
            DispatchQueue.main.async { self?.fitWindow(to: size) }
        })
        let hosting = NSHostingController(rootView: panel)
        hosting.sizingOptions = []
        window.title = "Sauce Connect"
        window.titleVisibility = .hidden
        window.appearance = NSAppearance(named: .darkAqua)
        window.isReleasedWhenClosed = false
        window.delegate = self
        window.contentViewController = hosting
        window.setContentSize(hosting.sizeThatFits(in: NSSize(width: 350, height: 1200)))
        if !window.setFrameUsingName("SauceConnectWindow") { window.center() }
        window.setFrameAutosaveName("SauceConnectWindow")
        configureMenu()
        bridge.showPanel = { [weak self] in self?.show() }
        bridge.onPair = { [weak self] in self?.status.button?.toolTip = "Sauce Connect · Connected" }
        bridge.start()
        let launch = NSAppleEventManager.shared().currentAppleEvent
        let atLogin = launch?.paramDescriptor(forKeyword: AEKeyword(keyAEPropData))?.enumCodeValue == AEKeyword(keyAELaunchedAsLogInItem)
        if !atLogin || !bridge.onboarded { DispatchQueue.main.async { self.show() } }
    }
    private func configureMenu() {
        let menu = NSMenu()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "Quit Sauce Connect", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let appItem = NSMenuItem()
        appItem.submenu = appMenu
        menu.addItem(appItem)
        let windowMenu = NSMenu(title: "Window")
        windowMenu.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windowMenu.addItem(withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        let windowItem = NSMenuItem()
        windowItem.submenu = windowMenu
        menu.addItem(windowItem)
        NSApp.mainMenu = menu
        NSApp.windowsMenu = windowMenu
    }
    private func fitWindow(to size: CGSize) {
        guard size.width > 0, size.height > 0 else { return }
        let frame = window.frame
        var next = window.frameRect(forContentRect: NSRect(origin: .zero, size: size))
        guard abs(next.height - frame.height) >= 0.5 || abs(next.width - frame.width) >= 0.5 else { return }
        next.origin = NSPoint(x: frame.minX, y: frame.maxY - next.height)
        window.setFrame(window.constrainFrameRect(next, to: window.screen), display: true)
    }
    @objc func toggle() {
        if window.isKeyWindow && !window.isMiniaturized { window.performClose(nil) } else { show() }
    }
    func show() {
        guard status != nil else { return }
        if NSApp.activationPolicy() != .regular { NSApp.setActivationPolicy(.regular) }
        if window.isMiniaturized { window.deminiaturize(nil) }
        NSApp.activate(ignoringOtherApps: true)
        window.makeKeyAndOrderFront(nil)
    }
    func windowWillClose(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows:Bool) -> Bool { show(); return true }
    func application(_ application:NSApplication,open urls:[URL]) {
        guard let url = urls.first, url.scheme == "sauce-connect", url.host == "open" else { return }
        if let provider = URLComponents(url:url,resolvingAgainstBaseURL:false)?.queryItems?.first(where:{$0.name=="assistant"})?.value,
           Assistant.labels[provider] != nil { bridge.select(provider) }
        DispatchQueue.main.async { self.show() }
    }
    func applicationWillTerminate(_ notification:Notification) { bridge.stop() }
}
let app = NSApplication.shared
let delegate = App()
app.setActivationPolicy(.accessory)
app.delegate = delegate
app.run()
