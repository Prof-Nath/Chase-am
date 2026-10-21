# CHASE AM! — private Android beta acceptance · THE BLUES

No outside testers, public launch, advertisements or paid infrastructure are authorized. All boxes below remain **unticked** until the owner tests the actual device. An APK build/signature check is not a successful phone playtest.

## Install and first start

Use the delivered APK only if its release receipt confirms it exists and validation passed. B1 is `CHASE-AM-1.0-Private-Beta-debug.apk` (code10, 1.0-private-beta.1). B2 is `CHASE-AM-1.0-Beta2-debug.apk` (code11, 1.0-private-beta.2), containing the teammate decision repairs described in REPAIR_HANDOFF.md. Package: `com.theblues.chaseam.debug`; Android8/API26 minimum. The offline build bundles the 3D game, human rig and textures, with no Internet/storage/microphone/location permissions and no game account. It needs a working Android System WebView with hardware WebGL support. Android version alone does not guarantee GPU support.

If a chat link says **No application found to open the link**, download has not been established. Long-press the supplied HTTPS download link, copy it into Chrome using the same ChatGPT account, then open Samsung **My Files > Downloads**. For the APK-only ZIP, extract it there and tap the APK inside. If the link itself still fails, report whether Chrome shows a web error or whether a file actually appears in Downloads; do not change APK versions or install an unrelated installer to solve a link error. Owner installation/startup remains pending.

1. Download the APK to the Samsung A14. Open it from Downloads/Files. If Android requests permission, allow installation from that specific source, then install. You may switch that permission off afterwards. No Play Store publication or preview authentication is involved.
2. Open **CHASE AM! Private Beta**. Start **Explore First**, keep **Low** graphics and the human character. Wait for the human-rig status. Verify the rig renders correctly before accepting art quality.
3. Try Safe Zone Chase on **First Chase** difficulty. Complete capture/replay and attempt survival. Then try 2v2. Keep 3v3 and optional rescue as experimental tests.
4. The first installed build has no approved final release signing identity. If a future locally rebuilt debug APK reports a signature conflict, preserve feedback first and uninstall the old debug package before installing the new one. Rebuilding on another machine can use a different debug key. No saved game progress is promised by this beta. Do not uninstall an unrelated app.
5. Optional Windows USB install with SDK platform-tools: `adb devices`, authorize your own laptop, then `adb install -r CHASE-AM-1.0-Private-Beta-debug.apk`. Physical USB install was not performed in development.

The APK is offline-only. The localhost two-browser Colyseus kit is a **separate test**, not a multiplayer mode inside this APK. No game server or account is needed for Solo/Team AI. Preserved-version web links are blocked in the native shell; use the browser Play Kit for those builds.

## Device checklist

- [ ] Initial menu appears without sign-in or an active data connection. Relaunch once in airplane mode.
- [ ] Face, skin, hair, hands, clothing, shoes and imported locomotion render correctly. No missing textures/T-pose/stretching. Player stays human on compatible hardware. An explicit GPU/model loading failure may activate the preserved lightweight fallback; record its message.
- [ ] Move/sprint with one finger each while rotating the camera with another. Release/cancel/orientation changes clear input. Camera, collision and shop doorway work in portrait and landscape; no essential control sits behind the system bars.
- [ ] Back during play pauses; Back again returns to menu; Back at menu exits. Back on the result screen returns to menu. Home/lock/app switching pauses sound and movement; returning requires RESUME.
- [ ] Running/walking/sprinting transitions and feet look natural. Listen for footsteps, music/danger cues, mute and volume. Audio requires the first game interaction.
- [ ] Complete Safe Solo, Two Chasers Lab and 2v2 capture/replay. Captured human watches an active teammate; all tagged means Chasers win; one active survivor at zero means Runners win.
- [ ] Safe Zones show nearby/entry/countdown/expiration, recover stamina, use18s stay/24s reserve/two visits/40s cooldown per Runner. Match timer continues. Exit grace remains1.25s. Passing through consumes a visit.
- [ ] Change clothes unseen at a purple point; moving cancels. A witnessed change remains known. Blend near two civilians; close contact still exposes you. Clothing is not invisibility.
- [ ] Optional rescue:20s detention, stand within1.5m, hold3s away from a visible nearby Chaser. Moving/releasing/switching targets cancels; one success per team, no reserve refill. All tagged ends the round immediately.
- [ ] Two parked keke, market, compounds, shop interior, signs and NPC routines remain present. Keke cannot be driven or entered.
- [ ] Finish three consecutive rounds without duplicate actors or crashes. Record FPS at1 minute and after3 rounds, plus stutter, heat, sound and touch responsiveness. Test 3v3 only after Solo/2v2.

## Graphics and compatibility notes

| Profile | Resolution scale divisor | Initial acceptance target | Use |
|---|---:|---:|---|
| Low |1.5|30FPS|Start here on Samsung A14/4GB devices|
| Medium |1.2|45FPS|Try after a stable Low session|
| High |1.0|60FPS|Sharper; compare heat and stutter|

Targets are acceptance goals, not measured results or frame caps. The profiles only change rendering resolution; they do not silently replace the human, remove NPCs or change match rules. Rendering is currently independent of device pixel ratio. No physical RAM/GPU memory/battery/thermal or device FPS measurements were made. A development-machine pathfinding benchmark is not phone performance. The six-agent team pool has structural limits, but textures/shaders/WebView memory need physical profiling.

The native wrapper pauses on backgrounding and offers explicit restart/close after a renderer-process loss. Restart returns to menu and loses the unfinished round. Android callback compilation and JavaScript lifecycle simulations are not evidence that actual GPU crash recovery was exercised. If the app closes repeatedly, record the circumstances and use the browser kit; do not call the build accepted.

## Crash or loading report

First record device model, Android version, Android System WebView/Chrome versions, game version, mode/difficulty/profile/character, orientation and exact steps. Capture the visible error and a short recording if practical. There is **no automatic telemetry/upload**.

For your own USB-connected device, reproduce once and collect scoped output on Windows:

```bat
adb logcat -d -s ChaseAm:E AndroidRuntime:E > chase-am-crash.txt
adb shell dumpsys meminfo com.theblues.chaseam.debug > chase-am-memory.txt
```

The first command reads existing scoped logs; do not clear the whole device's logs. These commands are prepared instructions, not physical-device measurements. Review logs before sharing and remove unrelated personal data. Device GPU/driver logs may require a separate targeted investigation. Debug builds allow USB-authorized WebView inspection; no public debug endpoint is enabled.

## Owner feedback template

Date/time:
Device/Android/WebView/Chrome:
Build filename + version:
Mode / difficulty / rescue enabled:
Graphics / character / orientation:
Load result + rig status:
FPS at1 minute / after3 rounds:
Result: capture/survival; time remaining; tags/rescues:
Touch/camera/collision/animation/audio observations:
Safe Zone/disguise observations:
Heat/stutter/background/Back/replay behaviour:
Fun and fairness (1–5) + explanation:
Exact defect reproduction steps / expected / actual:
Screenshot/recording/scoped-log filenames:
Acceptance: passed / failed / needs another test:

## Separate connected-client acceptance

Use `CHASE-AM-Connected-1v1-Android-Beta-Test-Kit.zip` on the laptop with Node24. Run `Start-Connected-Test.cmd`, open http://127.0.0.1:2567/network/ in two independent browser windows/profiles on the same laptop. Runner creates a private room; Chaser joins with the complete code; both READY. Verify remote appearance/movement, walls/occlusion, shared timer/capture, short disconnect/manual reconnect and intentional-leave forfeit. Leave/create a new room for replay.

The server binds127.0.0.1 only. A phone/hotspot peer cannot join this loopback address. No LAN/public backend, online teams or phone multiplayer acceptance is implied. It is Classic1v1; Safe Zones/disguise/crowds/rescue/audio remain off only in that separate lab. Two actual graphical clients remain owner acceptance when the supported browser capability is unavailable in development.
