#!/bin/bash
# Verifies the public Mac download. Only a notarized, stapled release may be listed.
set -euo pipefail
base='https://gimmethesauce.com/api/connect/mac'
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
meta=$(curl -fsSL --retry 2 "$base")
jq -e '.available == true' <<<"$meta" >/dev/null || { echo 'No public Mac installer is listed.' >&2; exit 1; }
curl -fsSL --retry 2 "$base?file=download" -o "$work/public.zip"
shasum -a 256 "$work/public.zip"
ditto -x -k "$work/public.zip" "$work/installed"
app="$work/installed/Sauce Connect.app"
codesign --verify --deep --strict --verbose=2 "$app"
codesign -dv --verbose=4 "$app" 2>"$work/identity"
grep -Fx 'TeamIdentifier=M7D53C4R5R' "$work/identity"
grep -Fx 'Identifier=com.gimmethesauce.connect' "$work/identity"
lipo -archs "$app/Contents/MacOS/SauceConnect" | grep -w arm64
xcrun stapler validate "$app"
spctl --assess --type execute --verbose=4 "$app"
echo 'Gatekeeper accepted this notarized public build.'
