#!/bin/bash
set -euo pipefail
base='https://gimmethesauce.com/api/connect/mac'
work=$(mktemp -d)
mount="$work/mount"
trap 'if mount | grep -Fq " on $mount "; then hdiutil detach "$mount"; fi; rm -rf "$work"' EXIT
meta=$(curl -fsSL --retry 2 "$base")
if jq -e '.available == true' <<<"$meta" >/dev/null; then
  curl -fsSL --retry 2 "$base?file=download" -o "$work/public.zip"
  ditto -x -k "$work/public.zip" "$work/installed"
  app="$work/installed/Sauce Connect.app"
  release=true
else
  jq -e '.preview == true' <<<"$meta" >/dev/null
  curl -fsSL --retry 2 "$base?file=preview" -o "$work/public.dmg"
  shasum -a 256 "$work/public.dmg"
  hdiutil attach -readonly -nobrowse -mountpoint "$mount" "$work/public.dmg"
  app="$work/installed/Sauce Connect.app"
  mkdir -p "$work/installed"
  ditto "$mount/Sauce Connect.app" "$app"
  release=false
fi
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
