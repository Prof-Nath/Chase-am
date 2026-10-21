# CHASE AM! — Mobile world review candidate

THE BLUES · 20 October 2026

Private review URL: https://chase-am-mobile-world-candidate.prof-nath.chatgpt.site/3d/

Gameplay implementation commit: `d26e0fdfad70fa0f729b632739b9196a4937005d`.

## Status

Implementation candidate, NOT owner accepted. The four owner-reported findings remain open in https://github.com/Prof-Nath/Chase-am/issues/1 until visibly tested and accepted. No Android APK is built or replaced by this sprint.

Baseline: `62c8861f3661b769e37df0c8351807ca204a6d66`, independently matched to existing private Site revision 15. Branch: `work/mobile-world-transformation-20261020`. The previous source session, its branch, APK and deployment have not been modified. This candidate has its own Site identity and source destination.

## Candidate changes

- Safe Rest: open-sided gateway, elevated cross, bright perimeter, camera-facing availability label and pooled world route dots. Direction guidance advances along the remaining route and avoids directing around corners through walls. Rest remains 18 seconds per stay, 24 seconds total, two visits, 40-second cooldown and 1.25-second exit grace. Dismount to activate rest; vehicle occupancy cannot replenish stamina.
- Mobile: default joystick 156px with viewport clamps, raised 84px plus bottom safe inset. Size, left offset, bottom offset and look sensitivity are adjustable in the menu and saved per device. Joystick travel scales with size. Movement, camera, sprint and brake maintain independent pointer ownership; rotation clears held input.
- Match keke: USE/enter/exit in offline Runner, Safe Chase, duo and human team Runner modes; a playable solo Chaser mode pursues an AI Runner. Both roles can steer, accelerate, reverse and brake in timed matches. Vehicles stay on connected roads, require stopping and a clear exit, cannot change clothes/blend/rescue while driving, and do not recharge stamina. Runners remain capturable inside vehicles; Chasers must dismount to tag. The original driving practice is retained.
- District: area increases from 11,648 to 28,208 square metres (2.42x). Connected north/south avenues, side avenues, junctions and pedestrian cuts join the original neighbourhood. Ten additional residential cover buildings, six market stalls and four enterable two-door interiors provide routes and sight breaks. Nine named destinations are walkable from the start. Existing disguises, NPCs, music, character assets, teams and connected-play foundations are retained.
- Performance safeguards: existing low graphics default, no extra animated NPC pool, pooled ten route markers, reduced perimeter tessellation, reused materials/static mesh merging and one-byte-per-cell static edge cache (27,873 bytes). These bounds do NOT establish physical Android FPS or memory performance.

## Verification

`npm run test:all` passed: 22 Canvas smoke groups, standalone/package and Android source/asset checks, plus 102 3D tests. Final 3D run repeated after the team capture fix. Includes actual main-script lifecycle with Babylon NullEngine and mocked DOM; both role UIs enter/drive/pause/brake/exit within matches, with a running timer. Route following from four rotating starts reaches active usable Safe Rest. Tests cover capture, cooldown, disguise, teams, pause/replay, vehicle collision/exit, chaser tag/timeout and bounded scene geometry.

Bundled character import check also passed (1 test), and preserved connected-play checks passed (3 tests with real sockets). Those socket checks do not verify networked vehicles. Full static build passed after installing the unchanged network-lab dependencies.

No graphical browser-control skill is available in this managed runtime. No graphical browser test, real touch-screen test, phone FPS measurement or physical Samsung A14 acceptance was performed. A successful build or NullEngine test is not visual acceptance.

## Owner test — leave every item open until accepted

1. Open the isolated private preview on Samsung A14, preferably landscape. Select EXPLORE FIRST; move, look and sprint together. Pause, return to menu, adjust each joystick setting and sensitivity, then rotate portrait/landscape. Check reachable controls, safe-area spacing and unobstructed scene.
2. Select SAFE ZONE CHASE. Follow the green route dots, arrow and distance into the gateway. Confirm green boundary, protection/arrival message, recovering stamina, expiry, exit grace and cooldown. A closed zone must say closed. Repeat with rotated starting streets. Dismount before entering.
3. Approach a yellow keke. Confirm proximity prompt and USE. Enter, accelerate, steer, reverse, brake and exit. Repeat in SAFE ZONE CHASE and BE THE CHASER, not just driving practice. Confirm match time continues, pause freezes the vehicle and stopped Runners can be tagged. Confirm Chaser must dismount to tag. Repeat with the human Runner in 2v2/3v3.
4. Navigate to OKE AYO FOOD COURT, UNITY CYCLE WORKSHOP, COMMUNITY HALL and AYO PROVISIONS. Enter at one door, leave at the other, and use surrounding lanes to break sight. Complete full matches via different routes. Note any invisible obstacles, dead ends or stuck AI.
5. At low graphics, play several complete matches. Report visible stutter, heat, missing graphics, control overlap, battery strain, loading time and any crash. Performance is not accepted until this device check passes.

## Known limits

Vehicle synchronization for connected multiplayer is not implemented. Connected client/server files remain unchanged and must not be presented as supporting these vehicle states. AI teammates and AI Chasers remain on foot; only the human Chaser in solo Chaser mode drives. This is a stylized procedural district with existing clothed character assets, not a final photorealistic art pass. World generation/navigation still occur at startup and need device profiling. A larger map also needs owner feedback on pursuit pacing.

GitHub currently contains a recovery README only, not the source archive claimed by that README. The issue preserves owner findings. This candidate's full source and history are preserved separately; do not claim a native GitHub source mirror until its objects and refs are verified there.

## Android reconciliation — after white-screen recovery is accepted

1. Keep the accepted Android recovery branch, APK and deployment unchanged as a checkpoint.
2. Create a new integration branch from the accepted Android repair HEAD. Record both parent SHAs. Compare this candidate to baseline `62c8861f3661b769e37df0c8351807ca204a6d66`.
3. Apply only `prototype-3d/` gameplay changes and associated tests; keep Android repair Activity, WebView, asset delivery, bootstrap diagnostics and packaging fixes. Keep the destination `.openai/hosting.json`; this candidate's project ID belongs exclusively to the isolated preview.
4. Resolve any overlapping rendering/input/bootstrap edits manually. Do not force-push or merge into production. Run `npm run test:all`, `npm run test:bundle`, and the Android repair acceptance checks, then rebuild the integrated assets and APK on the integration branch.
5. Test cold start offline, WebGL, assets/audio, touch and complete matches on the A14. Profile low graphics and both orientations. Re-test connected multiplayer independently; vehicles are not networked.
6. Publish or merge only after explicit owner acceptance of the integrated candidate. Archive source, assets, dependency lockfiles, complete Git history, SHA256s and exact accepted APK together.

## Restore backup

Unzip the source/history backup. It contains tracked source, `CHASE-AM-Mobile-World-History.bundle`, an integration patch and this handoff. `git clone CHASE-AM-Mobile-World-History.bundle restored` restores the recorded branch and reachable history. Run `git fsck --full`, then `npm run setup`, `npm run test:all`, `npm run test:bundle` and `npm run build`. Dependency installation requires network; the backup does not include node_modules or an Android SDK.
