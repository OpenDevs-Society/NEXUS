# Frequently asked questions

English · [Türkçe](translations/FAQ.tr.md) · [Polski](translations/FAQ.pl.md)

## What works if my internet goes down?

Once signed in, you can control compatible devices on your home network and run local scenes. For schedules, keep NEXUS running in the background on desktop or open on screen on Android. Sync, weather and cloud AI replies require internet access.

## Where can I use NEXUS?

Choose Windows, macOS, Linux, Android or iOS under Downloads. Use the app to control devices and the website to manage your account and subscription.

## What’s included for free, and what does NEXUS+ add?

The free plan includes unlimited devices and rooms, local Home Assistant connections and 30 NEXUS AI replies per day. NEXUS+ includes 2,000 replies per month and access to supported cloud integrations.

## How do I find my subscription in the app?

Sign in with the email address you used at checkout. If your subscription is missing, compare the address in Profile with the one on your receipt.

## How do I check if my device is compatible?

Look for your brand and platform under Devices. Some models require you to enable local access in the manufacturer’s app. You can also add Matter and Zigbee devices connected to Home Assistant through that integration.

Check [compatibility](COMPATIBILITY.md), [connector requirements](CONNECTORS.md) and [physical device reports](HARDWARE-VERIFICATION.md).

## How do I add a device that doesn’t appear in the scan?

Check that it is powered on and shares your home network with NEXUS. Switch from guest Wi-Fi to your main network. Open Add device and scan again. If needed, select the model from the catalog and enter its address.

## Can I view camera images?

Add a compatible ONVIF camera manually to take snapshots. Live video streaming is unavailable. You can also set up alerts from supported motion and door sensors.

## How do I cancel NEXUS+?

Open Billing in the app or your account on this site and turn off renewal. You keep access to NEXUS+ through the end of your paid period.

## How do I control devices while away from home?

Connect your phone or computer to your home network through a VPN. You can then control your saved devices in NEXUS without exposing their ports to the internet.

[Remote access guide](REMOTE-ACCESS.md)

## How do I install NEXUS on my iPhone?

Download the IPA file. Use Sideloadly on a Mac or Windows PC to sign it with your Apple Account and install it on your iPhone.

[Download IPA](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-ios-unsigned.ipa) · [Installation guide](IOS-BUILD.md)

## Why do I need an account?

Your free account keeps rooms, devices and scenes in sync across your screens. To share control of your home, invite members and choose their permissions under Family.

## Where do my passwords and home data go?

Device passwords and keys stay on the device where you entered them. Your account syncs home data such as rooms and scenes. When using cloud AI, your message and relevant device names and states go to the AI service. External alerts go to the channels you select. See the [privacy policy](https://nexus-smarthome.pages.dev/privacy).

## How do I move to a new phone or computer?

Sign in with the same NEXUS account. To transfer settings by file, save a backup in Settings on your old device and restore it on the new one. Enter device passwords again because backups exclude them.

## Which Windows installer should I use?

Install NEXUS from the Microsoft Store. If you download the .exe directly, Windows may warn that it can’t verify the publisher because the installer is unsigned. Compare its SHA-256 checksum with the one under Verify file before you install.

[Verify your download](VERIFY-DOWNLOAD.md)
