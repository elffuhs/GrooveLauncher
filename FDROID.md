# F-Droid

This document describes how GrooveLauncher2 can be built and published on [F-Droid](https://f-droid.org). The app is FOSS (MIT license) and all of its dependencies are open source, so it can be rebuilt from source by the F-Droid build server and signed with the F-Droid key.

## Building from source (no npm required)

The compiled web UI (HTML/CSS/JS) is checked in at `android/app/src/main/assets/`, so the Android project builds with Gradle alone:

```bash
cd android
./gradlew assembleRegularRelease -PuniversalApk
```

This produces a single universal APK at:

```
app/build/outputs/apk/regular/release/app-regular-release.apk
```

Notes:

- The `regular` flavor is the standard WebView-based build with application ID `web.bmdominatezz.gravy`. The `*GeckoView` flavors are alternative builds and are not needed for F-Droid.
- `-PuniversalApk` disables ABI splits and produces one APK instead of four per-ABI splits. Without the flag, the build produces the usual per-ABI APKs used for GitHub releases.
- The release build type falls back to the debug signing config, so no keystore is needed to build; F-Droid re-signs the APK with its own key during the build. GitHub release builds still sign with the upload keystore via the `android.injected.signing.*` properties, which take precedence.
- `gradle.local.properties` is optional. Missing values for `CAK` and `CHANGELOG` default to empty strings.

If you modify the web UI (`src/`, `www/`), regenerate and commit the Android assets so the checked-in copy stays in sync:

```bash
npm install
npm run build:production
git add android/app/src/main/assets
```

The stable release workflow (`.github/workflows/release.yml`) does this automatically: it regenerates the assets and commits them together with the version bump **before** the release is tagged, so every release tag is self-contained and buildable by F-Droid.

## Suggested F-Droid build recipe

For the F-Droid metadata (fdroiddata) repository, the maintainer can use:

```yaml
Categories:
  - Launcher
License: MIT
Name: GrooveLauncher2
Summary: A groovy personalized home screen experience for Android
Author: Berkay Tumal
RepoType: git
Repo: https://github.com/elffuhs/GrooveLauncher.git
AutoName: GrooveLauncher2
AutoVersion: Version
VersionName: 0.7.0-beta
VersionCode: 70
Subdir: android
Build:
  - ./gradlew assembleRegularRelease -PuniversalApk
Output: app/build/outputs/apk/regular/release/app-regular-release.apk
UpdateCheckMode: Tags
UpdateCheckData:
  - repo: https://github.com/elffuhs/GrooveLauncher.git
    tag: ^v([0-9.]+(-beta)?)$
    version: $1
    versionName: $1
```

`VersionName`/`VersionCode` are also declared in `android/app/build.gradle.kts` between the `VERSIONNAME START/END` and `VERSIONCODE START/END` markers (maintained by `scripts/update-versions.js`), and the store listing text and screenshots already live in `fastlane/metadata/android/`.

## Dependency licenses

All Android dependencies are free and open source and available from Maven Central, Google Maven, or the Mozilla Maven repository:

- AndroidX / Material Components (Apache 2.0)
- NanoHTTPD (BSD 3-Clause)
- Shizuku (Apache 2.0)
- GeckoView (MPL 2.0, GeckoView flavors only)

## Permission notes for submission

- `QUERY_ALL_PACKAGES`: required for a launcher to list all installed apps.
- `READ_CONTACTS`: used to resolve contact photos when a phone number is looked up, and to detect the default contacts app.
- `READ_MEDIA_IMAGES` / `READ_MEDIA_VIDEO` / `READ_EXTERNAL_STORAGE`: wallpaper picking.
- `REQUEST_DELETE_PACKAGES`: uninstalling apps from the launcher.
- `EXPAND_STATUS_BAR`, `MODIFY_DAY_NIGHT_MODE`: signature-level permissions that are no-ops on regular devices.
