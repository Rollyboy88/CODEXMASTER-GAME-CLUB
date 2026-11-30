# Codexmaster Game Club

An offline purple-and-gold arcade for browsers and Android. Open `index.html` in a browser or install the Android APK. XP and records are stored on each device.

## Screenshot games

| Games | Play mode |
| --- | --- |
| Rummy | 13-card meld puzzle |
| Teen Patti, Poker | Hand-category drills |
| Andar Bahar, Dragon Tiger, Baccarat | Rank matching, rank comparison and card arithmetic |
| Car Roulette, Slots | Timing and symbol-alignment challenges |
| Ludo, Chess | Two players on the same device |
| Carrom, 8 Ball Pool | Pocketing practice with aim and power controls |
| Call Break | One complete 13-trick deal against three bots |
| Crash, Aviator | Rocket and plane obstacle courses |

The six original arcade games are also available. Chess uses [chess.js 1.4.0](https://github.com/jhlywa/chess.js) under its [BSD-2-Clause license](vendor/chess.LICENSE).

## Android APK

The [Android APK workflow](https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions/workflows/android.yml) builds on pushes to `main` and can also be run manually. It packages the offline website, verifies the APK signature and installs and launches the app on an Android emulator.

1. Sign in to GitHub and open the latest workflow run.
2. Under **Artifacts**, download **Codexmaster-Game-Club-APK** and extract the ZIP.
3. On Android 6 or later, open `Codexmaster-Game-Club.apk` from Files and follow the system installation prompt. If Android asks, allow installs from the app opening the APK.
4. Launch **Codexmaster Game Club**. Try a game, use Android Back to return to the lobby, then reopen the app and check XP or records. The APK also works in airplane mode.

This is a debug APK for testing. GitHub-hosted runners may generate a different debug signing key for a later build. If Android rejects an update because the signatures differ, uninstalling the previous build will clear its local progress.

For a local build, use JDK 17, Gradle 8.9, Android SDK 35 and Build Tools 34.0.0. Run `gradle -p android assembleDebug` from the repository root.
