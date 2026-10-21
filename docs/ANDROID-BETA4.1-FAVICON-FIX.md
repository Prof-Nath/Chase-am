# Android Beta 4.1 startup repair candidate

Owner evidence: Android 15, Samsung SM-A145F, WebView 155.0.8059.43 displayed
`Local asset HTTP 404 · /favicon.ico`. The native diagnostics worked, but this
did not demonstrate that the game menu or 3D world had loaded.

## Confirmed defect and correction

The native server rejected `/favicon.ico`, and the HTTP error callback treated
every HTTP error as fatal. This could cover the game with the native failure
panel even if its own initialization succeeded. The fixed policy responds to
same-origin optional icon requests with 204 and ignores icon-only network/HTTP
errors. Main-frame errors, JavaScript failures, renderer failures and failures
of required HTML, CSS, bundles, models and audio remain reportable failures.
The icon policy cannot suppress errors for remote hosts, non-GET requests,
unexpected ports, required assets or main-frame navigation.

All WebView console levels and local requests/results are now recorded, including
events after the first failure. Uncaught errors/rejected promises retain stacks.
The failure UI shows a scrollable session log and COPY DIAGNOSTICS. The on-screen
buffer retains the last 128K characters; full emitted messages are split into
Logcat-safe chunks. No diagnostic data is transmitted externally.

Milestones identify startup-script execution, DOM readiness, bundle execution,
required binary loads, game-module execution, Babylon engine creation, scene
creation and the first successful scene render. Native READY is sent only after
that successful render, followed by two animation frames. A console error alone
does not count as an uncaught/fatal error.

## Install and test

The candidate uses `com.theblues.chaseam.debug.beta4fix`, version code 14, and
the label **CHASE AM! Beta 4 Fix**. It can install alongside the older Beta 4
without deleting that app's data. Open the new label explicitly.

Acceptance still requires the real game menu, a playable 3D Runner/Chaser round,
working keke entry/drive/brake/exit and airplane-mode startup on the owner's A14.
If startup fails, press COPY DIAGNOSTICS and send the copied text. Removing the
favicon error alone is not acceptance and does not prove the earlier white-screen
root cause. Keep the old app until records are no longer needed.

## Validation and limits

18 production Java request-policy cases passed. 15 focused game/vehicle tests
passed using Babylon NullEngine (no rendered pixels). The native Java sources
compile against Android SDK 35 with JDK 17; the APK passes v2/v3 signature
verification. All eight packaged game files match the generated manifest and
prepared source byte-for-byte. Models and audio are local; textures used by the
bundled GLB models are embedded. Original character/audio bytes are unchanged.

There is no connected Android device, adb, Android emulator or /dev/kvm in this
environment. Real WebView execution, successful physical WebGL rendering and
Samsung A14 acceptance are unverified. Milestones describe instrumented code
paths, not observations from the owner's phone.

Build: `npm ci`, `npm run android:prepare:3d`, then Gradle assembleDebug or the
existing `scripts/build-android-sdk.sh` fallback with Android SDK 35 and JDK 17.
The SDK fallback now compiles every Java source, including the request policy.
Run the policy regression with `python3 tests/android-favicon-policy.test.py`.
No gameplay expansion, public deployment or changes to main are part of this fix.
