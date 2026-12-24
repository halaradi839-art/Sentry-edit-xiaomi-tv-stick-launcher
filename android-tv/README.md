# Xiaomi TV Stick Launcher (Android TV APK)

This folder wraps the crystal-clear launcher interface as a real Android TV `HOME` launcher with:

- **Hardware-decoded 1080p video background** (`MediaPlayer` + `TextureView`) behind a completely transparent `WebView`, keeping playback smooth on the Xiaomi TV Stick.
- **Real installed TV apps** fetched automatically via Android `PackageManager` and launched directly from the D-pad remote.
- **Automatic APK builds on GitHub** via `.github/workflows/build-apk.yml`.

## Download & Install on Xiaomi TV Stick

1. Push this repo to GitHub. GitHub Actions automatically builds **`XiaomiTVStickLauncher.apk`** and attaches it under **Releases → latest** (and **Actions → Build Xiaomi TV Stick APK → Artifacts**).
2. On your Xiaomi TV Stick, enable **Developer options → Install unknown apps** for **Downloader** (or enable **USB/Network Debugging** for ADB).
3. Download and install **`XiaomiTVStickLauncher.apk`**.
4. Open **Mi TV Glass** from your apps row, or go to **Settings → Apps → Default apps → Home app** to make it your default launcher.
