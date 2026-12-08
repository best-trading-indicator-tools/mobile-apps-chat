// Finds the face in every viral-features photo with Apple's Vision framework (local, free) and writes
// src/lib/seo/viral-feature-faces.json: photo path → [top, bottom] of the faces, in percent of the
// image height (0 = top edge). The cards use it to put the hook caption above or below the face, never on it.
// Run after adding or replacing photos:  swift scripts/viral-feature-faces.swift
import Foundation
import Vision
import AppKit

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let folders = ["public/viral-features", "public/viral-features/ideas"]
var out: [String: [Int]] = [:]

for folder in folders {
  let dir = root.appendingPathComponent(folder)
  guard let files = try? FileManager.default.contentsOfDirectory(atPath: dir.path) else { continue }
  for file in files.sorted() where file.hasSuffix(".webp") {
    let url = dir.appendingPathComponent(file)
    guard let image = NSImage(contentsOf: url),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let request = VNDetectFaceRectanglesRequest()
    try? VNImageRequestHandler(cgImage: cg).perform([request])
    // Every face that is not tiny (a face in a background poster or a reflection would be).
    let faces = (request.results ?? []).filter { $0.boundingBox.height > 0.04 }
    guard !faces.isEmpty else { continue }
    // Vision measures from the bottom; the cards measure from the top. Pad a little for hair and chin.
    let top = faces.map { 1 - $0.boundingBox.maxY }.min()! - 0.03
    let bottom = faces.map { 1 - $0.boundingBox.minY }.max()! + 0.02
    out["/" + folder.replacingOccurrences(of: "public/", with: "") + "/" + file] = [Int((max(0, top) * 100).rounded()), Int((min(1, bottom) * 100).rounded())]
  }
}

let data = try JSONSerialization.data(withJSONObject: out, options: [.prettyPrinted, .sortedKeys])
try data.write(to: root.appendingPathComponent("src/lib/seo/viral-feature-faces.json"))
print("faces found in \(out.count) photos")
