# Android test-build preparation — CHASE AM! 0.4

**No APK has been compiled, installed or tested.** Java is present; Android SDK, adb and Gradle are not available in this environment.

An offline native wrapper is now included in `android/`. It reads the generated standalone game from the APK's bundled assets and uses `WebView.loadDataWithBaseURL` with a non-network HTTPS origin. It has no Internet permission, JavaScript bridge, remote login, ad SDK or billing integration. Native Back is intended to pause a running round and exit when already paused/menu; app backgrounding is intended to pause; rotation is intended to preserve the round. These native behaviors are source implementations, NOT verified device results.

## Prepare on a machine with Android tooling

1. Run `npm test` from the project root. This also generates the standalone game and copies it to `android/app/src/main/assets/index.html`.
2. Install/configure Android SDK Platform 35, SDK Build Tools 35.0.0, JDK 17 and Gradle 8.11.1. The project pins Android Gradle Plugin 8.9.2 to this documented compatible toolchain; it is not a claim to use the latest tooling.
3. Set `ANDROID_HOME` or create an untracked `android/local.properties` with the machine's SDK path. Do not commit machine paths, signing keys or credentials.
4. Open `android/` in Android Studio using the installed Gradle distribution, or run `gradle -p android assembleDebug` from the project root.
5. The expected output, IF compilation succeeds, is `android/app/build/outputs/apk/debug/app-debug.apk`. This path is not evidence an APK exists.
6. Install using `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`. Test on a real phone before distributing.

No Gradle wrapper scripts/JAR are included because this environment cannot generate and verify them. With the toolchain installed, `gradle -p android wrapper --gradle-version 8.11.1` can generate them for later reproducibility. First dependency/tool downloads require internet; the intended resulting game runs offline. Application ID `com.theblues.chaseam.debug` is for private testing, not a finalized store identifier.

## Mandatory device acceptance

Test current Android System WebView and Chrome on a Samsung A14-class phone: portrait/landscape safe areas, simultaneous joystick+sprint, capture/timeout/rematch, disguise recognition, shop doorway, touch cancellation, rotation mid-drag, Android Back, app switch/resume, sound after resume, offline cold start, crashes, battery and measured FPS. Check the game's support for Canvas.roundRect in the installed WebView. Do not claim a native pass based on the Node VM tests.

## Official references consulted

- AGP 8.9 compatibility: https://developer.android.com/build/releases/agp-8-9-0-release-notes
- Loading self-contained HTML: https://developer.android.com/develop/ui/views/layout/webapps/load-local-content

The standalone browser file remains available for testing without native packaging. Android local-file opening behavior depends on browser/file-manager support. Hosted preview remains owner-private; do not publish it publicly or weaken account authentication merely to run a test.
