# NEXUS for iPhone

[Download the latest IPA](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-ios-unsigned.ipa) · [SHA-256](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-iOS.txt)

The IPA is unsigned. Use [Sideloadly](https://sideloadly.io/) on Windows or macOS to sign it with your Apple Account and install it on your iPhone. The app is distributed outside the App Store. Installation on a physical iPhone has not yet been verified.

## Build it yourself

Prerequisites: a Mac, Xcode (current release), Node 22, and an iPhone connected by cable (or Wi-Fi debugging).

```bash
npm install
npm run build:full        # builds web assets and syncs them into ios/App/App/public
npx cap sync ios
open ios/App/App.xcworkspace   # or ios/App/App.xcodeproj if no workspace exists
```

In Xcode: select the **App** target > **Signing & Capabilities** > tick *Automatically manage signing* > choose your
**Personal Team**. Change the bundle identifier (for example `com.yourname.nexus`) because `com.nexus.app` is taken for
free accounts. Pick your iPhone and press Run. On the phone: Settings > General > VPN & Device Management > trust your
developer profile.

## Limits of a free Apple ID

- The app expires after **7 days**. Re-run from Xcode (or let AltStore refresh it) to re-sign it.
- At most 3 apps with a free Personal Team on a device.
- **Push notifications are not available on iOS**: APNs needs a paid account. Notifications while the app is open and
  the local automation features work; closed-app push does not.
- The home hub (the desktop app) still does the always-on work; the iPhone is a client.