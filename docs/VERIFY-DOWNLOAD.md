# Optional file verification / İsteğe bağlı dosya doğrulama

[Türkçe](#türkçe)

You can install NEXUS without checking SHA-256. To check file integrity, use the checksum for the exact version, file and processor you downloaded. The links below are for the [latest release](https://github.com/Enard52/nexus-releases/releases/latest).

| Platform | SHA-256 |
| --- | --- |
| Windows | [SHA256SUMS-Windows.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-Windows.txt) |
| macOS | [SHA256SUMS-macOS.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-macOS.txt) |
| Linux x64 | [SHA256SUMS-Linux.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-Linux.txt) |
| Linux ARM64 | [SHA256SUMS-Linux-arm64.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-Linux-arm64.txt) |
| Android | [SHA256SUMS-Android.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-Android.txt) |
| iOS | [SHA256SUMS-iOS.txt](https://github.com/Enard52/nexus-releases/releases/latest/download/SHA256SUMS-iOS.txt) |

## Check a file

Run the command for your platform in the download folder. Replace the example filename with the one you downloaded.

| Platform | Command |
| --- | --- |
| Windows PowerShell | `(Get-FileHash .\NEXUS-Setup.exe -Algorithm SHA256).Hash` |
| Linux | `sha256sum NEXUS-linux.AppImage` |
| macOS | `shasum -a 256 NEXUS-mac.dmg` |

Compare the result with the published checksum for that file. If the values differ, do not install the file. A match checks file integrity. It does not verify the publisher’s identity.

For iOS, check the original IPA before signing it if you want to compare checksums. Signing changes the file. Installation still requires a signed IPA.

## Android build provenance (optional)

If the release includes a build attestation, you can verify it with the [GitHub CLI](https://cli.github.com/).

```bash
gh attestation verify NEXUS-Android.apk --repo OpenDevs-Society/NEXUS
```

## Türkçe

NEXUS’u kurmak için SHA-256 kontrolü gerekmez. İstersen dosyanın bütünlüğünü kontrol etmek için yukarıdaki tablodan platformuna ve işlemcine uygun bağlantıyı aç. Bağlantılar [son sürüme](https://github.com/Enard52/nexus-releases/releases/latest) aittir.

İndirme klasöründe işletim sistemine uygun komutu çalıştır. Örnekteki dosya adını indirdiğin dosyanın adıyla değiştir.

| Platform | Komut |
| --- | --- |
| Windows PowerShell | `(Get-FileHash .\NEXUS-Setup.exe -Algorithm SHA256).Hash` |
| Linux | `sha256sum NEXUS-linux.AppImage` |
| macOS | `shasum -a 256 NEXUS-mac.dmg` |

Sonucu aynı sürüm ve dosya için yayımlanan değerle karşılaştır. Değerler farklıysa dosyayı kurma. Eşleşme dosyanın bütünlüğünü gösterir. Yayıncının kimliğini doğrulamaz.

iOS’ta IPA dosyasını kurmak için imzalaman gerekir. İmzalama dosyayı değiştirdiği için isteğe bağlı kontrolü imzalamadan önce yap.

Android sürümünde derleme kanıtı varsa yukarıdaki GitHub CLI komutuyla doğrulayabilirsin.
