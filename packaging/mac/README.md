# Sauce Connect for macOS

The Apple silicon menu app on macOS 14+ embeds a standalone Node runtime and the website’s existing connector. First launch explains the connection, detects signed-in assistants, and asks the user to choose one. A short-lived, single-use pairing proof opens the Sauce site in the default browser. The app uses loopback port 48766 so the legacy terminal connector on 48765 can keep serving its existing tab. The app stores the approved pairing under the current user’s Application Support directory. Disconnect revokes it. Provider login credentials stay with the provider’s own agent. When Claude Code is installed but signed out, the app offers **Sign in to Claude**. It runs Claude Code’s own subscription login (`claude auth login --claudeai`), which opens the browser; the window shows the sign-in link and accepts a pasted code if the browser doesn’t return automatically. Pairing a signed-out Claude Code from the website opens this window instead of showing a terminal command.

## Local build

Use the official, standalone arm64 Node distribution (22 or later) and Xcode Command Line Tools. Set `SAUCE_NODE_BINARY` to the Node binary inside the extracted distribution. Run `bash packaging/mac/build.sh`. The resulting app and ZIP are in `build/mac`. A local build uses an ad-hoc signature.

## Public release

For a standalone download, use the Jennifer Attias Developer ID Application identity and notarize the app in Xcode Organizer or with the build script. After Apple accepts it, export the notarized app and create the release archive with `ditto -c -k --norsrc --noextattr --keepParent "Sauce Connect.app" SauceConnect-macOS.zip`. Verify that the ticket survives extraction before release. Attach the ZIP to the private `mac-connect-<build>` release. Run **Publish notarized Sauce Connect** on main and select **Standalone download without Sparkle automatic updates**. This build offers manual downloads. Once a Sparkle update channel is published, every later release must carry a valid archive signature.

### Sparkle updates

Use the Jennifer Attias Developer ID Application identity, team M7D53C4R5R, and an authenticated notarytool keychain profile. Download Sparkle 2.10.1 from its official release, verify the archive SHA-256 `1a856d2a9edb8e628de88121d7be04cf0e2167f8641650b78fca00b14244cf27`, and extract it. Generate the app’s Sparkle EdDSA key once using the official key generator and keep the private key in the signing keychain. Use the same public key for subsequent releases.

Set `SAUCE_SIGN_IDENTITY`, `SAUCE_NOTARY_PROFILE`, `SAUCE_SPARKLE_DIR`, `SAUCE_SPARKLE_PUBLIC_KEY`, `SAUCE_VERSION` and an increasing numeric `SAUCE_BUILD` before running the build script. It signs nested executables, submits the ZIP to Apple, staples the accepted ticket and checks Gatekeeper. Sign the final ZIP with Sparkle’s `sign_update`; save only the resulting EdDSA signature in `signature.txt`. Attach these two files to a private release named `mac-connect-<build>` and run **Publish notarized Sauce Connect** on main with that tag. Publication verifies the publisher’s team, ticket and archive signature and updates the site’s download and Sparkle feed atomically. The website exposes a download only after a published release exists.
