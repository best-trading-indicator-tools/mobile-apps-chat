#!/bin/bash
set -euo pipefail
base='https://gimmethesauce.com/api/connect/mac'
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
meta=$(curl -fsSL --retry 2 "$base")
if jq -e '.available == true' <<<"$meta" >/dev/null; then
  file=download
  release=true
else
  jq -e '.preview == true' <<<"$meta" >/dev/null
  file=preview
  release=false
fi
curl -fsSL --retry 2 "$base?file=$file" -o "$work/public.zip"
if ! "$release"; then
  echo "0475768b11b8837f68cb9c3fb9e4b678c4fa66173f1e73352459566f68a53ca0  $work/public.zip" | shasum -a 256 --check
fi
ditto -x -k "$work/public.zip" "$work/installed"
app="$work/installed/Sauce Connect.app"
codesign --verify --deep --strict --verbose=2 "$app"
codesign -dv --verbose=4 "$app" 2>"$work/identity"
grep -Fx 'TeamIdentifier=M7D53C4R5R' "$work/identity"
grep -Fx 'Identifier=com.gimmethesauce.connect' "$work/identity"
lipo -archs "$app/Contents/MacOS/SauceConnect" | grep -w arm64
if spctl --assess --type execute --verbose=4 "$app"; then
  echo 'Gatekeeper accepted this public build.'
else
  echo 'Gatekeeper did not accept this public build.'
  if "$release"; then exit 1; fi
fi
if "$release"; then xcrun stapler validate "$app"; fi
