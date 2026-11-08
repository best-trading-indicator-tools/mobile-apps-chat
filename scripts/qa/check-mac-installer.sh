#!/bin/bash
set -euo pipefail
base='https://gimmethesauce.com/api/connect/mac'
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
meta=$(curl -fsSL --retry 2 "$base")
files=()
if jq -e '.available == true' <<<"$meta" >/dev/null; then files+=(download); fi
if jq -e '.preview == true' <<<"$meta" >/dev/null; then files+=(preview); fi
(( ${#files[@]} > 0 )) || { echo 'No public Mac installer is listed.' >&2; exit 1; }
for file in "${files[@]}"; do
  target="$work/$file"
  mkdir "$target"
  curl -fsSL --retry 2 "$base?file=$file" -o "$target/public.zip"
  if [[ "$file" == preview ]]; then
    echo "67c7b38adac8d5bcc612bef316e9233f7ef7af60666dc0542486c9dfd84a49db  $target/public.zip" | shasum -a 256 --check
  fi
  ditto -x -k "$target/public.zip" "$target/installed"
  app="$target/installed/Sauce Connect.app"
  codesign --verify --deep --strict --verbose=2 "$app"
  codesign -dv --verbose=4 "$app" 2>"$target/identity"
  grep -Fx 'TeamIdentifier=M7D53C4R5R' "$target/identity"
  grep -Fx 'Identifier=com.gimmethesauce.connect' "$target/identity"
  lipo -archs "$app/Contents/MacOS/SauceConnect" | grep -w arm64
  if spctl --assess --type execute --verbose=4 "$app"; then
    echo 'Gatekeeper accepted this public build.'
  else
    echo 'Gatekeeper did not accept this public build.'
    if [[ "$file" == download ]]; then exit 1; fi
  fi
  if [[ "$file" == download ]]; then xcrun stapler validate "$app"; fi
done
