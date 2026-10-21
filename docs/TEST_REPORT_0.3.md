# Verification report — CHASE AM! 0.3, 2026-10-16

## Starting artifact

Inspected all seven files in the supplied prototype, including README, handoff, Canvas source, markup, CSS, package and mocked smoke test. Original prototype passed its basic runtime smoke test. Original source is preserved in Git's root commit `d3128fa`.

## Automated verification

Run `npm test` (or `node tests/smoke.test.cjs`) and `npm run build`. Node v24.19.0. No third-party runtime or test dependencies.

17 deterministic regression groups pass:

1. Frame loop, Canvas draw calls, role selection, start/pause/resume.
2. Three-second ready countdown freezes actors and timer.
3. Chaser is held while AI runner moves during head start.
4. Human runner can use head start, followed by timed pursuit.
5. Minute rollover produces `02:00`, never `01:60`.
6. Large moves cannot tunnel through a wall and can slide along it.
7. Four swept-clear navigation routes, including shop entry and exit; bot reaches each target without entering walls.
8. Pause, window blur and lost joystick capture clear held controls.
9. Unseen disguise grants 20 seconds; cooldown applies; witnessed change does not grant anonymity; skin remains unchanged.
10. Crowd/zone blend, close-range detection and sprint noise.
11. Capture and timeout outcomes for both roles, plus rematch.
12. 22 legal NPC spawns and collision invariants, eight seeded 30-second simulations.
13. Sponsor inventory contains only the fictional, unapproved demo shop.
14. A second pointer cannot steal joystick control; unrelated pointer releases cannot cancel the active sprint finger.
15. Blending in plain sight preserves recognition; wall occlusion breaks recognition.
16. A recognized disguise is burned instead of becoming reusable camouflage.
17. Static world bitmap is built once and reused across frames and resize.

Additional packaging test builds `dist/CHASE-AM-Play.html`, checks embedded assets, executes its actual embedded script in the VM through start/pause, checks Canvas sizing at 360×800, 412×915, 800×360 and 1366×768, and compares hosted assets against source. These are viewport-dimension checks, not real browser layout or mobile-device tests.

These use a VM with mocked DOM/Canvas and injected test-only access. They verify game logic and drawing-call execution, not raster appearance, browser rendering, input hardware or measured FPS. The shipped browser code exposes no mutable debug API.

## Real-browser attempt and limits

The managed preview was attempted with `sites-preview start /workspace/sites/chase-am`. It failed before serving: `bwrap: Can't mount proc on /newroot/proc: Operation not permitted`. Status subsequently reported stopped. The provided supervisor could not run in this container; no replacement server or browser installation was used to evade that limitation.

Actual browser gameplay, physical Android multitouch, mobile safe areas and low-end performance remain UNVERIFIED. No screenshot, gameplay video, browser FPS result or real-device pass is claimed. Browser sign-in was encountered when checking GitHub creation; the connected GitHub operations have no create-repository tool. A secure GitHub sign-in attempt was made in this follow-up but did not complete. No verified GitHub commit exists at this checkpoint.

## Manual acceptance checklist

- [ ] Open private preview in Chrome/Edge, inspect visual world, start both roles.
- [ ] Move in four directions, diagonal, sprint and exhaust/recover stamina.
- [ ] Countdown → runner head start → chase → capture/timeout → rematch.
- [ ] Enter Sabi Mart north door, use wardrobe, hide behind shelves, leave again.
- [ ] Lose chaser using a corner and crowd; verify seen versus unseen outfit changes.
- [ ] Pause, switch tabs/apps, return, resume: no time loss or stuck movement.
- [ ] Android portrait and landscape: joystick plus sprint simultaneously, cancel touch, rotate.
- [ ] Check button overlap and text on 360×800, 412×915, 800×360 and desktop.
- [ ] Measure FPS and battery/thermal behavior on an affordable physical phone.

## Known limits

Procedural 2D art, basic NPC routines, one enterable shop, no multiplayer, no persistent progression, no installable/offline-cache PWA, no Android package, no real sponsor integrations or transactions. Hosted reload still requires connectivity; extracted files run offline. Match balance needs human playtesting. Static background art is cached in a single approximately 10 MB bitmap with a direct-drawing fallback if caching fails; real-device FPS and memory remain unmeasured. Escape bot still uses player distance to select escape destinations; this is not a human perception simulation.
