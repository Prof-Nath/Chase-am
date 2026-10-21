> **October 20 recovery candidate:** see `docs/recovery-20261020/OWNER-GUIDE.md` for the current private test. For a clean source checkout run `npm run setup` before `npm run build`; this installs both the game bundler and the separate Colyseus lab dependencies. Historical handoffs below describe earlier milestones.

Current1.0 Android beta repair sprint: read `docs/beta/REPAIR_HANDOFF.md` and `docs/beta/ANDROID_ACCEPTANCE.md`; the B1 report remains in `docs/beta/SPRINT_HANDOFF.md`. Build with JDK17/SDK35 using `Build-Android-Beta.cmd` (Node dependencies required) or `npm run android:prepare:3d` then `cd android && ./gradlew assembleDebug`. The debug package is offline-only; release receipts distinguish an actual validated APK from physical-device/graphical acceptance.

Latest development: **Team Chase 1.0 prototype**. Continue `work/team-chase-1.0` with `docs/3d/TEAM_CHASE_1.0.md` and `docs/3d/ACCEPTANCE_1.0.md`. Offline 2v2/3v3 and optional one-rescue lab extend preserved solo. A separate localhost connected 1v1 candidate has SDK/NullEngine integration tests; it is not verified graphical/browser internet multiplayer. No APK/commercial launch claim.

# CHASE AM! — First Chase 0.4

An independent Nigerian neighbourhood chase-game prototype by **THE BLUES**. Original procedural Canvas art. No runtime dependencies, accounts, paid APIs, tracking, real brands or in-game purchases.

## Play on Windows

Extract the entire ZIP and double-click `START-WINDOWS.bat` or open `index.html` in Chrome/Edge. All three frontend files must stay together. No installation or server required. The release also includes `CHASE-AM-Play.html`, a single-file offline copy with the scripts and styles embedded. Android file-opening behavior still depends on your browser and file manager. If you prefer HTTP, run `py serve-preview.py` and open `http://127.0.0.1:4173`.

Select **Runner** or **Chaser**, then start. Three seconds to get ready, three seconds of runner head start, then a 150-second match. Runner survives to win; chaser catches the runner to win.

- WASD/arrows: move; Shift: hold sprint.
- Space: toggle blend; use marked hiding areas or nearby pedestrians.
- E: change outfit at a gold wardrobe marker (runner only).
- F: visit fictional Sabi Mart; Esc: pause/resume.
- Touch: drag the left joystick; hold SPRINT with a second finger; tap other actions.

The chaser's memory persists when it loses sight. Sprinting nearby makes noise. An outfit change out of sight grants 20 seconds of better crowd camouflage; a witnessed change does not fool the chaser. Close contact can still reveal/capture a disguised runner. Once recognized, that disguise is burned; blending while the chaser is watching does not make you disappear. Break sight around a corner first. Alerts give approximate distance, never a hiding-coordinate marker.

## Implemented in source

Both solo roles; collision and radius-aware AI pathfinding; 22 NPCs with shopper/vendor/commuter/neighbour roaming settings; market and one enterable fictional shop; blend, timed outfit disguise, sight/memory/noise; proximity alerts; timer, capture, rematch, pause-on-focus-loss; keyboard and pointer controls; responsive layouts.

## Mobile and Android preparation

Rotation now releases held controls. Exhausted sprint recovers to 25% before another burst, and the AI runner uses sight/noise memory with finite sprint stamina. Pressed buttons expose their selected state to assistive technology.

`npm run android:prepare` generates the exact standalone game asset for the offline Android wrapper in `android/`. That wrapper is source only: no APK has been compiled or installed. See [Android instructions](docs/ANDROID.md) for the required tooling and tests.

## Verification and limitations

`npm test` passes 22 gameplay/rendering regression groups plus standalone packaging checks using mocked DOM/Canvas. `npm run build` copies the game into `dist/` for hosting. Read [the test report](docs/TEST_REPORT.md) for exact coverage and infrastructure failures. **Real-browser gameplay and physical-device touch remain unverified at this checkpoint.** There is no APK, multiplayer, PWA cache, real sponsor system or production launch claim.

Static world art is cached once at 1850×1340 (about 10 MB of bitmap memory); no physical-phone performance measurement is claimed.

Read [Android notes](docs/ANDROID.md), [ranked next tasks](docs/NEXT_STEPS.md) and [continuation instructions](CONTINUE_WORK.md). The original `WORK_HANDOFF.md` remains preserved.

## Preservation and separation

The proposed GitHub destination is private `Prof-Nath/chase-am`. Creation/push has not been verified; see [GitHub restoration steps](docs/GITHUB_BACKUP.md). The source ZIP and Git bundle preserve the project independently of hosting. Blue Studio, NathLab and Opportunity Checker were not modified.

For future sponsored buildings, obtain business authorization, add clear advertising disclosure and retain useful gameplay without sponsors. `sponsorLocations` is a fictional demo inventory only. No real business logos/artwork or transactional integrations are present.

Copyright © 2026 THE BLUES. All rights reserved. Working title; no trademark/app-store clearance claimed.

## Experimental third-person 3D branch

The original Canvas game remains unchanged. `prototype-3d/` contains a separately editable Babylon.js experiment, built to `dist/3d/` and `dist/CHASE-AM-3D-Prototype.html`. The preserved 0.3 fallback is copied to `dist/legacy/0.3/`. Read [the transition plan](docs/3d/TRANSITION.md), [test limits](docs/3d/TEST_REPORT.md) and [3D handoff](docs/3d/HANDOFF.md). Run `npm ci`, `npm run test:all` and `npm run build` for the full branch.

Twelve 3D input/rule/engine tests pass alongside the 22 existing Canvas groups. **No graphical browser, physical Android or APK pass is claimed.** `npm run android:prepare:3d` selects the experimental standalone for the existing native wrapper; `npm run android:prepare` selects Canvas again. This asset selection is not an Android compilation.
# Android gameplay validation

Use [the phone testing guide](docs/3d/PHONE_TEST.md) for the compiled Wi-Fi kit and acceptance checklist. `py -3 serve-phone-test.py --lan` on Windows (or `python3 serve-phone-test.py --lan`) serves only `dist/`, redirects to `/3d/`, and needs no preview login. Build first in a source checkout; the downloadable kit includes built assets. `python3 tests/phone-server.test.py` verifies HTTP delivery, not graphical gameplay.

## Unity District 0.6 interim art build

The new visual/map work is isolated on work/district-character-art-0.6. See docs/3d/ART_DIRECTION.md for implemented human-rig changes, expanded district and final-character replacement plan. Original Canvas root and earlier 3D fallback remain available. Engine tests are not graphical acceptance.

## Street Chase 0.7

The separate work/chase-energy-0.7 branch adds run/sprint and camera tuning, original locally synthesized sound, general danger callouts, two parked keke and interim character/street refinements. Read docs/3d/STREET_CHASE_0.7.md for actual checks, remaining art limitations and the owner testing checklist. Gameplay is still 1v1 Solo Runner; no firearms, traffic or driving is claimed.

## Solo Chase 0.8

`work/solo-disguise-0.8` continues 0.7 with fair approximate hearing, contextual outfit changes/recognition, lightweight population routines, clear objectives and two difficulty settings. Read [the release handoff](docs/3d/SOLO_CHASE_0.8.md). Characters remain procedural; rigged-asset research is documented separately. No graphical/audio/physical Android acceptance or APK is claimed. All earlier versions remain preserved.

## Safe Chase 0.9

Separate Safe Zone Chase and experimental Two Chasers Lab preserve Classic Solo. Read [the latest handoff](docs/3d/SAFE_TEAM_0.9.md) and [multiplayer foundation](docs/3d/MULTIPLAYER_0.9.md). The isolated `network-lab` tests local Colyseus SDK sockets only; no online browser game or paid hosting is enabled. `npm run test:all` tests the game, `npm --prefix network-lab test` tests the separately installed room lab.
