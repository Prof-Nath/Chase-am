# CHASE AM! 0.4 — verification report, 2026-10-16

Continued from verified source commit `205e33e3f1c707832c72849deaa012d357456111` on new branch `work/mobile-readiness-0.4`. Version 0.3 remains tagged `checkpoint/v0.3`; prior branch and downloadable backups are preserved. See TEST_REPORT_0.3.md for original coverage/history.

## Passed

`npm test` under Node v24.19.0 passes 22 regression groups. All 17 prior groups still pass; five additional groups cover:

- Resize/rotation clears held joystick, sprint, pointer ownership and keyboard input.
- Exhausted player sprint cannot flicker back on until at least 25% stamina returns.
- Runner AI remembers its last sight/noise observation, then forgets; unseen player coordinates do not change a seeded patrol destination.
- AI runner sprint stamina drains, recovers and respects its own exhaustion lock.
- Diagonal movement and one-axis movement have equal speed.

Packaging checks execute the actual standalone script through start/pause in the VM, compare embedded/hosted source bytes and check Canvas dimensions at 360×800, 412×915, 800×360 and 1366×768. Android preparation copies that exact standalone file into native assets and verifies equality. Native manifest has no uses-permission declarations; manifest/resource XML parses successfully. Source syntax and whitespace checks pass.

These are logic, asset and source checks using mocked DOM/Canvas. They are NOT real browser rendering, CSS layout, measured FPS, audible sound, Android compilation or physical-device testing.

## Browser and GitHub blockers

The managed browser-preview supervisor previously failed with a container proc-mount error. No evidence of infrastructure recovery was available. The private hosted preview needs owner authentication, whose investigation was explicitly excluded from this continuation.

Checking the pending Google/GitHub browser session was rejected by automatic approval review, which interpreted that action as repeating the authentication investigation. It was not retried or bypassed. A separate attempt to open the preserved offline game through a synchronized local-file URL was rejected because this browser supports only HTTP/HTTPS navigation. No file/data/raw-protocol workaround was used. Real graphical gameplay therefore remains UNVERIFIED.

GitHub lookup still returned 404 (repository absent or inaccessible to this connection). No GitHub creation/push or remote commit SHA is claimed. A separate public HTTPS playtest copy would require explicit audience approval; it has not been created.

## Android status

Offline wrapper source and generated HTML asset exist. No Android SDK, adb or Gradle was detected; Java alone cannot compile an Android APK. The wrapper has NOT been compiled or installed. Android Back, safe-area padding, app lifecycle, rotation and audio require native testing.

## Remaining product limits

Solo prototype with procedural art, 22 basic pedestrian routines, one shop interior and fictional sponsorship inventory. No online multiplayer, real ads, shopping transactions, persistent progression, PWA install/cache or released Android app. AI runner no longer selects destinations from hidden player coordinates, but is still a simple sight/memory/pathfinding bot. Human playtesting is required for balance and fun. Static world cache remains about 10 MB; FPS and memory are unmeasured on real phones.
