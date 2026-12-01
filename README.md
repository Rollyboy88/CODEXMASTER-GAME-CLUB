# Codexmaster Arcade

A landscape-first offline arcade with an illustrated purple-and-gold lobby, quick play, a two-row scrolling shelf with arrow and swipe navigation, category filters, search, and local personal records. The 100 challenges, including 13 base games and 87 levels, cover memory matching, sequencing, sliding tiles, light grids, and reaction timing.

Open `index.html` in a browser to try the arcade. The Flutter Android app opens the bundled arcade in a landscape WebView. Flutter provides the app shell and Android Back navigation. The Back button closes the active challenge and returns to the lobby.

## Android APK

The [Android APK workflow](https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions/workflows/android.yml) runs on every push to `main` and supports manual runs. It packages the arcade, verifies the APK signature, and checks that the featured challenge is visible after installing and launching on an Android emulator.

Open the workflow run, download **Codexmaster-Game-Club-APK** from **Artifacts**, and extract the ZIP. Open the APK on Android and follow the installation prompt. This is a debug APK for testing. An earlier debug build signed with another signing key must be removed before installing this build. Removing the app clears its local data.

For a local build, use Flutter 3.32.8, JDK 17 and Android SDK 35. Run `flutter pub get` and `flutter build apk --debug` from the repository root.
