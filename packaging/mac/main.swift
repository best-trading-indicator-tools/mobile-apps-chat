import AppKit
import Combine
import SwiftUI
#if canImport(Sparkle)
import Sparkle
#endif

final class App: NSObject, NSApplicationDelegate, NSPopoverDelegate {
    private let bridge = Bridge()
    private let popover = NSPopover()
    private var status: NSStatusItem!
    private var hosting: NSHostingController<Panel>!
    private var observation: AnyCancellable?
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
        hosting = NSHostingController(rootView:Panel(bridge:bridge,checkUpdates:check))
        popover.contentViewController = hosting; popover.behavior = .transient; popover.delegate = self
        bridge.showPanel = { [weak self] in self?.show() }
        bridge.onPair = { [weak self] in self?.status.button?.toolTip = "Sauce Connect · Connected" }
        observation = bridge.objectWillChange.sink { [weak self] _ in DispatchQueue.main.async { self?.resize() } }
        bridge.start()
        let launch = NSAppleEventManager.shared().currentAppleEvent
        let atLogin = launch?.paramDescriptor(forKeyword: AEKeyword(keyAEPropData))?.enumCodeValue == AEKeyword(keyAELaunchedAsLogInItem)
        if !atLogin || !bridge.onboarded { DispatchQueue.main.async { self.show() } }
    }
    private func resize() {
        guard hosting != nil else { return }
        hosting.view.layoutSubtreeIfNeeded()
        let size = hosting.view.fittingSize
        if size.width > 0 && size.height > 0 { popover.contentSize = size }
    }
    @objc func toggle() { if popover.isShown { popover.performClose(nil) } else { show() } }
    func show() {
        guard let button = status?.button else { return }
        resize(); NSApp.activate(ignoringOtherApps:true)
        if !popover.isShown { popover.show(relativeTo:button.bounds,of:button,preferredEdge:.minY) }
        popover.contentViewController?.view.window?.makeKey()
    }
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
