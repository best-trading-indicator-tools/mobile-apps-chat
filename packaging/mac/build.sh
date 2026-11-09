#!/bin/bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
out="${1:-$root/build/mac}"
node_bin="${SAUCE_NODE_BINARY:-$(command -v node)}"
identity="${SAUCE_SIGN_IDENTITY:--}"
# SAUCE_PREVIEW=1 signs with Developer ID but skips notarization, for the download offered while Apple reviews a release.
preview="${SAUCE_PREVIEW:-}"
if [[ "$preview" == 1 && "$identity" == "-" ]]; then echo "A preview needs the Developer ID Application identity in SAUCE_SIGN_IDENTITY." >&2; exit 1; fi
if [[ "$preview" == 1 && -n "${SAUCE_SPARKLE_PUBLIC_KEY:-}" ]]; then echo "A preview is a standalone download without Sparkle." >&2; exit 1; fi
runtime_root="$(cd "$(dirname "$node_bin")/.." && pwd)"
license="${SAUCE_NODE_LICENSE:-$runtime_root/LICENSE}"
if [[ ! -f "$license" ]]; then echo "Set SAUCE_NODE_BINARY and SAUCE_NODE_LICENSE to the official Node distribution." >&2; exit 1; fi
if otool -L "$node_bin" | tail -n +2 | grep -Ev '^[[:space:]]*(/System/Library/|/usr/lib/)' >/dev/null; then
  echo "Use the standalone Node binary from nodejs.org; Homebrew dynamic libraries cannot be shipped by themselves." >&2; exit 1
fi
"$node_bin" -e 'if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1)'
mkdir -p "$out"
scratch="$(mktemp -d "$out/.bundle-XXXXXX")"
trap 'rm -rf "$scratch"' EXIT
app="$scratch/Sauce Connect.app"
contents="$app/Contents"
mkdir -p "$contents"/{MacOS,Resources,Helpers}
arch="$(uname -m)"
if ! lipo "$node_bin" -verify_arch "$arch"; then echo "The Node architecture must match the build host." >&2; exit 1; fi
cp "$node_bin" "$contents/Helpers/node"
cp "$license" "$contents/Resources/Node-LICENSE.txt"
cp "$root/public/brand/gimmethesauce-icon.png" "$contents/Resources/brand.png"
cp "$root/public/downloads/sauce-connect.mjs" "$root/packaging/mac/desktop.mjs" "$contents/Resources/"
icons="$scratch/Sauce.iconset"; mkdir -p "$icons"
for size in 16 32 128 256 512; do
  sips -z "$size" "$size" "$contents/Resources/brand.png" --out "$icons/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z "$double" "$double" "$contents/Resources/brand.png" --out "$icons/icon_${size}x${size}@2x.png" >/dev/null
done
python3 - "$icons" "$contents/Resources/Sauce.icns" <<'ICNS'
from pathlib import Path
import struct,sys
icons,output=map(Path,sys.argv[1:])
entries=[('ic07','128x128'),('ic08','256x256'),('ic09','512x512'),('ic10','512x512@2x'),('ic11','16x16@2x'),('ic12','32x32@2x'),('ic13','128x128@2x'),('ic14','256x256@2x')]
def chunk(tag, data): return tag.encode()+struct.pack('>I',len(data)+8)+data
output.write_bytes(chunk('icns', b''.join(chunk(tag, (icons/('icon_'+size+'.png')).read_bytes()) for tag,size in entries)))
ICNS
python3 - "$contents/Info.plist" <<'PY'
import os,sys,plistlib
info=dict(CFBundleInfoDictionaryVersion="6.0",CFBundlePackageType="APPL",CFBundleName="Sauce Connect",CFBundleDisplayName="Sauce Connect",
          CFBundleExecutable="SauceConnect",CFBundleIdentifier="com.gimmethesauce.connect",CFBundleIconFile="Sauce.icns",
          CFBundleShortVersionString=os.getenv("SAUCE_VERSION","1.0.1"),CFBundleVersion=os.getenv("SAUCE_BUILD","2"),LSMinimumSystemVersion="14.0",
          LSUIElement=True,NSHighResolutionCapable=True,CFBundleURLTypes=[dict(CFBundleURLName="Open Sauce Connect",CFBundleURLSchemes=["sauce-connect"])])
key=os.getenv("SAUCE_SPARKLE_PUBLIC_KEY")
if key:
    info.update(SUPublicEDKey=key,SUFeedURL="https://gimmethesauce.com/api/connect/mac?file=updates",SUEnableAutomaticChecks=True,SUAutomaticallyUpdate=True)
with open(sys.argv[1],"wb") as f: plistlib.dump(info,f)
PY
flags=(-target "$arch-apple-macos14.0" -module-cache-path "$scratch/modules" -O)
if [[ -n "${SAUCE_SPARKLE_DIR:-}" ]]; then
  mkdir -p "$contents/Frameworks"
  ditto "$SAUCE_SPARKLE_DIR/Sparkle.framework" "$contents/Frameworks/Sparkle.framework"
  cp "$SAUCE_SPARKLE_DIR/LICENSE" "$contents/Resources/Sparkle-LICENSE.txt"
  flags+=(-F "$SAUCE_SPARKLE_DIR" -framework Sparkle -Xlinker -rpath -Xlinker @executable_path/../Frameworks)
fi
if [[ -n "${SAUCE_SPARKLE_PUBLIC_KEY:-}" && -z "${SAUCE_SPARKLE_DIR:-}" ]]; then
  echo "A configured update feed requires the Sparkle framework." >&2; exit 1
fi
xcrun swiftc "${flags[@]}" "$root"/packaging/mac/{Bridge,Panel,main}.swift -o "$contents/MacOS/SauceConnect"
sign=(--force --sign "$identity" --options runtime)
if [[ "$identity" != "-" ]]; then sign+=(--timestamp); fi
if [[ "$identity" != "-" && -d "$contents/Frameworks/Sparkle.framework" ]]; then
  framework="$contents/Frameworks/Sparkle.framework"
  for component in "$framework"/Versions/Current/XPCServices/*.xpc "$framework/Versions/Current/Autoupdate" "$framework/Versions/Current/Updater.app"; do
    codesign "${sign[@]}" --preserve-metadata=entitlements "$component"
  done
  codesign "${sign[@]}" "$framework"
fi
codesign "${sign[@]}" --entitlements "$root/packaging/mac/node.entitlements" "$contents/Helpers/node"
codesign "${sign[@]}" "$app"
codesign --verify --deep --strict "$app"
if [[ "$identity" != "-" && "$preview" != 1 ]]; then
  : "${SAUCE_NOTARY_PROFILE:?A notarytool keychain profile is required for release}"
  ditto -c -k --keepParent "$app" "$scratch/submit.zip"
  xcrun notarytool submit "$scratch/submit.zip" --keychain-profile "$SAUCE_NOTARY_PROFILE" --wait --output-format json > "$scratch/notary.json"
  python3 -c 'import json,sys; sys.exit(json.load(open(sys.argv[1]))["status"] != "Accepted")' "$scratch/notary.json"
  xcrun stapler staple "$app"; xcrun stapler validate "$app"; spctl -a -t exec "$app"
fi
ditto -c -k --keepParent "$app" "$scratch/SauceConnect-macOS.zip"
rm -rf "$out/Sauce Connect.app"
mv "$app" "$out/Sauce Connect.app"
mv "$scratch/SauceConnect-macOS.zip" "$out/SauceConnect-macOS.zip"
echo "Built $out/Sauce Connect.app"
