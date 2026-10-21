# Android beta B2 — teammate decision repairs

Continue `work/android-team-repairs-1.0`, based on preserved B1 commit `e6b3180227b11c4c6612c51adcbfbe68ea1d3c13`. This is a gameplay repair, not a new feature release. Preserve every historical ref, the original B1 APK and all prior downloads. Other THE BLUES projects were not changed.

## Reproduced defects and repairs

An observed simulation trace showed AI Runner teammates stopping at the tailor rack during the opening pursuit, then choosing distant destinations whose first route segment passed back through a visible pursuer. Both were tagged within roughly seven seconds in the traced Street 3v3 opening. Focused old-code tests reproduced both defects.

Runner decisions now score legal route clearance and initial separation using only visible or briefly remembered threats. They retain stable plans, throttle emergency planning, spread destinations between allies, seek finite Safe Zone rest earlier, choose safer exits before protection ends and defer clothing changes while their own pursuit memory is active. An approaching visible pursuer cancels an unfinished change without granting disguise. Optional rescue approaches require a clear enough route, adequate detention time and no nearby visible guard. These heuristics do not guarantee rescue success.

Chaser speeds/perception, legal sightings and radio, capture distances, human controls, Solo modes, the human rig and Safe Zone rules remain unchanged. No live hidden opponent positions are supplied to Runner decisions. Protection remains 18 seconds per stay, 24 seconds total, two visits, 40-second cooldown, per Runner. No reserve refill was added.

## Recorded tests

- 81 3D tests passed, including six focused decision regressions; 22 Canvas groups and packaging/native-source checks passed.
- Seven local networking tests passed (SDK and socket-to-NullEngine scenes), plus three loopback HTTP tests. These are not graphical multiplayer acceptance.
- Complete browser build passed. See external release receipts for exact source commit, APK package/signature checks, archive restoration and deployment results.

The deterministic 12-case audit uses one Safe Zone rotation and three limited human-input policies with moving NPCs. Final results after the planning throttle:

| Format/difficulty | Circuit | Adaptive escape | Cover/rescue enabled |
|---|---|---|---|
|2v2 First|Runners|Runners|Chasers|
|2v2 Street|Chasers|Chasers|Chasers|
|3v3 First|Runners|Runners|Runners|
|3v3 Street|Chasers|Chasers|Runners|

B1 produced three Runner wins/nine Chaser wins and lost all six 3v3 samples. B2 produces six Runner wins/six Chaser wins, including four of six 3v3 samples. This does not estimate human win rates or certify balance. Some human policies perform worse as opponents redistribute their targets. In all four winning 3v3 samples the scripted human was tagged, while at least one teammate survived to the timer. Finite AI Safe Zone visits now occur (zero to two per agent); some AI complete changes. None of the sampled rounds achieved a rescue or effective crowd blend. Controlled rule tests cover those mechanics separately; do not claim their tactics are accepted from these samples. Keep Street 3v3 experimental and obtain human/device feedback before further tuning.

## Device and access evidence

The owner repeatedly reported "No application found to open the link". There is no confirmed APK download, installation, WebView startup, GPU render or completed phone round. This is an access blocker, not evidence of an APK crash. The APK-only ZIP and original APK remain preserved. A native HTTPS download was supplied as an alternative to sandbox links; owner success is still unconfirmed. Use Chrome to download, then Samsung My Files > Downloads to open the APK. Do not install third-party installer apps or disable Play Protect to bypass a link error.

No supported control-browser skill or physical Android device is available in this session. The Sites instruction says: "If `$control-browser` is unavailable, skip browser QA: do not start a preview server, install a browser, or improvise another browser-control path." No new visual, heard-audio, physical-device, FPS, RAM, battery or two graphical-client acceptance is claimed. Owner art approval remains pending. Use ANDROID_ACCEPTANCE.md and RELEASE_GATES.md.

## Packaging and recovery

B2 uses Android versionCode 11/versionName 1.0-private-beta.2 for the meaningful AI repairs. Do not claim the APK exists unless the release receipt confirms it. The original B1 debug key was not retained, so compare signing fingerprints; a different key requires uninstalling only the earlier CHASE AM debug package before B2 installation. No production signing identity exists yet.

Run tests/builds first, then `npm run android:prepare:3d` LAST before Gradle. Canvas packaging tests overwrite the same ignored Android asset. `python3 scripts/audit-offline-apk.py APK` verifies bundled source, rig, animations and self-contained GLB resources; package/signature/zipalign checks are separate. Structural completeness is not an airplane-mode phone test.

The updated full-history archive contains a source snapshot, all-ref Git bundle, exact browser output and archived JS/network dependencies with restore instructions. It does not recursively embed previous large archives. Earlier downloads remain saved separately; B1 full-history ZIP SHA256 is `6cbb9165c70d7253f60da2447bfa4db28a0e7215584f991be3e614dd7c4937b6`. Android SDK/JDK/Gradle tools and private debug keys are outside source backups. Android rebuilding needs the pinned tools and an initial dependency download or an existing Gradle cache.

## GitHub

Official GitHub metadata now confirms `Prof-Nath/Chase-am` is private and accessible. Before any write, its main branch contents returned "This repository is empty." The available connector cannot recreate original commit metadata, a root commit or exact tag refs. Do not silently rewrite history through its commit API. A verified full-history Git bundle may be stored as a recovery file in the private repository; that archival commit is distinct from the source commit and is not a live branch/tag mirror. Report exact achieved backup scope from the remote receipt. No authentication workaround or force push is authorized. Later use an authenticated normal Git push of all preserved branches/tags after inspecting remote refs; keep any archive-only main history intact.

## Next acceptance milestone

First confirm the owner downloads and installs the APK. Test Explore/Low with the rigged human, touch movement/camera/sprint/audio/Back/background and airplane-mode relaunch; then complete Safe Solo and 2v2 rounds. Measure 3v3 on Samsung A14 and collect match reports before changing difficulty. Test the separate connected kit in two independent graphical browser windows. Driving, advanced team modes, procedural-NPC replacement and public services remain outside this repair sprint.
