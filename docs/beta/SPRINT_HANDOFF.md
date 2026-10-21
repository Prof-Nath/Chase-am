# CHASE AM! — Android beta acceptance sprint · THE BLUES

Continue `work/android-beta-acceptance-1.0`, based on1.0 commit929e44669020fff952b4cb5e2e4c846d73474ae2. The final source SHA, deployment and APK validation are in the release receipts. Keep the game at1.0 rather than treating this as feature expansion. Do not change other THE BLUES projects, audiences, paid infrastructure or advertisements.

## Recovery and preservation

Workspace maintenance removed the interrupted checkout/toolchain/audit before this continuation. The saved1.0 full-history ZIP was recovered from its existing saved identity and matched SHA256148bb92b5a3a571c69e4f79612748d77f3daf0a05a66e70247a57c780354f1b5. Its bundle passed fsck; all11 branches/11 tags were restored before creating this separate branch. The unfinished earlier audit was discarded and rerun; no results from that interruption are claimed. The exact previous archive is retained inside the new backup. Preserve original Canvas0.3/0.4 and all3D versions.

## Changed functionality

1. Static navigation edges are cached once in6873 bytes. Previously each BFS rechecked unchanged wall segments for each grid neighbour. Exact-path parity against an independent old BFS covers21 reachable/unreachable/corner cases; all12 full audit rounds produce identical result records before/after caching. A40-query development-machine sample fell from1312.21ms to41.45ms, returning the same3150 nodes. This is a CPU microbenchmark, not physical Android FPS, RAM, battery or thermal acceptance. Cache construction is additional startup work, and navigation remains valid only while map collision geometry is static. Future doors/vehicles must invalidate/rebuild affected edges or use a separate dynamic-obstacle layer.
2. Low/Medium/High resolution choices use scale divisors1.5/1.2/1.0. Low remains the original default; no character/NPC/match downgrade occurs.30/45/60FPS are owner acceptance targets, not measured results or frame caps. The65-bone CC0 human and imported animations remain unchanged; NPCs are still procedural. No new visual acceptance or art asset is claimed.
3. Native Android Back now pauses active play, returns a paused/result screen to menu and exits only at menu. The old HUD-only handler could toggle pause/resume and leave a completed round with no effective Back action. Actual main-handler tests cover the new JavaScript callback. Native callback behaviour still needs the device test.
4. The permission-free Java WebView shell adds explicit renderer-loss restart/close, destroys unusable WebViews, avoids automatic resume after backgrounding and logs JavaScript ERROR messages locally under ChaseAm. No JavaScript-to-Java bridge, analytics or automatic report upload. Network/file/content loads remain disabled; HTTPS in-memory origin and embedded assets are retained. Compiling this recovery callback is not exercising an actual renderer crash.
5. Added official Gradle8.11.1 wrapper with distribution SHA256 pin and licence. Android versionCode10/versionName1.0-private-beta.1, debug packagecom.theblues.chaseam.debug; minSdk26/targetSdk35. Existing native wrapper is retained instead of introducing another framework. Source receipt determines whether assembleDebug and APK checks succeeded. The Android acceptance guide and release gates cover installation, crashes, compatibility, profiles, match feedback and future NPC replacement.

## Team balance findings

`scripts/audit-team-balance.mjs` tests2v2/3v3 × First/Street × circuit/adaptive/cover policies with ordinary moving NPC routines, at0.05s simulation steps. No teleportation or hidden-position steering: adaptive policy uses current LOS/range sightings and2.5s remembered positions. Circle-route decisions and corner avoidance, finite sprint and occasional legal Safe Zone visits differ by policy. Cover policy can attempt outfit changes/hiding and enables optional rescue; it does not guarantee opportunities arise. Scripted policies are limited approximations of players.

| Format/difficulty | Circuit | Adaptive escape | Cover/rescue enabled |
|---|---|---|---|
|2v2 First|Chasers|Runners survived timer|Chasers|
|2v2 Street|Chasers|Runners survived timer|Runners survived timer|
|3v3 First|Chasers|Chasers|Chasers|
|3v3 Street|Chasers|Chasers|Chasers|

Three Runner wins/nine Chaser wins do not establish a win-rate estimate or human fairness. They refute the inference that every team match is necessarily unwinnable from the previous four fixed-route losses. Adaptive2v2 survives90/120s while circuit2v2 tags the human around49/51s. In First2v2 the cover policy spends about68s stationary and eventually loses; hiding indefinitely is not immunity. All3v3 cases lost, so keep it explicitly experimental.

Every AI teammate was captured/detained in these samples. All changed outfit once and none visited a Safe Zone. Human scripted policies used protection mostly by passing through (0–2.8s); only one sampled policy completed an outfit change and none achieved effective crowd blending or a rescue. Therefore these samples do **not** accept disguise/crowd/rescue tactics or18s-stay balance; controlled existing regressions verify those mechanics. Do not lower Chaser speeds or grant invisible knowledge merely to manufacture a target win rate. No Chaser speed, sight, capture, stamina or Safe Zone rule was changed. Next tune AI Runner route/early-rest decisions from device/human observations and targeted captures, then test additional rotations/policies. One successful rescue remains finite and capture/timeout rules remain preserved.

## Android packaging and networking

The existing native WebView is appropriate for this offline embedded Babylon game: no CDN, external framework, account, backend or native engine migration is required. The game cannot use Colyseus inside this permission-free APK. The separately preserved connected1v1 kit needs Node24 on a laptop and serves loopback127.0.0.1 only. SDK sockets + NullEngine scenes are not two graphical browser clients or phone multiplayer. Internet/LAN work requires its own approved backend/security/latency and actual-client milestone; no public listener or paid plan was activated.

This environment initially had a Java runtime without javac. Official SDK command tools13, platform35/build-tools35 and Gradle8.11.1 were downloaded and checksum-verified. A checksum-verified Eclipse Temurin JDK17 provides the compiler. The SDK's installed licences/toolchains and task-local Gradle cache are outside Git. The managed network's existing system Java CA trust store is used for Gradle HTTPS; TLS verification was not disabled. Toolchains/caches are not part of the ordinary source ZIP; instructions pin them, while JS/network dependencies are archived for offline browser rebuilding. A valid debug APK still needs physical installation/WebGL/audio/performance acceptance; no launch readiness claim.

## Tests and remaining gates

75 3D/rules/engine/rig/input/audio/main-handler tests;22 Canvas regression groups plus packaging/native-source checks;3 loopback HTTP tests;7 local networking tests (4 foundation +3 socket-to-scene) passed in the recorded final run. Full audit records matched before/after navigation caching. Pose/image tests remain non-graphical. The supported control-browser capability is absent, and the Sites workflow explicitly requires skipping browser QA; do not improvise another browser path. No actual GPU pixels, heard audio, two graphical browser clients, physical Android or Windows launch acceptance is claimed. Read final logs/receipts for authoritative packaging/recovery results.

Use ANDROID_ACCEPTANCE.md and RELEASE_GATES.md. First owner milestone: install debug APK on Samsung A14, airplane-mode Explore/Low/human, camera/touch/Back/background/audio, Safe Solo and2v2 full rounds, then profile3v3. Report device/WebView versions and scoped crashes. Follow with two real browser windows in the connected kit. Keep owner art approval pending.

Personal GitHub remains unverified unless the final receipt independently records private visibility and remote refs/SHA. A Sites source push is not Prof-Nath/chase-am. Use approved authentication, inspect remote commits, never force-push/delete refs; stop on security rejection. Restore all historical refs from the bundle for later synchronization.

Official technical references: https://developer.android.com/develop/ui/views/layout/webapps/load-local-content ; https://developer.android.com/reference/android/webkit/WebViewClient#onRenderProcessGone(android.webkit.WebView,%20android.webkit.RenderProcessGoneDetail) ; https://developer.android.com/build/building-cmdline ; https://docs.gradle.org/8.11.1/release-notes.html .
