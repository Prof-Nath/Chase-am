# 3D prototype verification — 2026-10-16

## Passed

- All **22 preserved Canvas regression groups**, standalone packaging tests and Android Canvas asset checks still pass.
- **12 new 3D tests** pass: three mocked pointer/input tests; eight rendering-independent movement/navigation/chase tests; one real Babylon NullEngine scene/geometry/camera test.
- The Babylon test constructs volumetric meshes and an animated actor rig, runs the engine render lifecycle without GPU output, checks that the default camera is behind/above the player, and uses real mesh ray picking to stop the camera before a building.
- Rules cover normalized camera-relative diagonals, swept wall collision/sliding, shop-door and around-building routes, countdown/head start, an entire stationary-player capture simulation, timeout survival, loss of sight/search expiry, and noncompetitive exploration.
- Pointer tests cover simultaneous movement+sprint+look using distinct IDs, ownership protection, cancellation and resize release. These do not certify physical touch hardware.
- `npm run build` bundles Babylon.js 9.31.0 with esbuild 0.25.12 into local browser assets and a self-contained HTML file. Approximately 1.6 MiB uncompressed JavaScript. Licenses/notice retained.
- Original Canvas root files and 0.3 standalone checksums are compared with preserved checkpoints before packaging.

## NOT verified

No real graphical browser or physical Android gameplay pass occurred. Babylon NullEngine does NOT produce WebGL pixels. Browser text signs, GPU shaders, visual quality, touch layout/sensitivity, visible animation and real FPS remain unverified. Do not describe this milestone as a finished or graphically verified 3D game.

The known managed preview-supervisor proc-mount failure had no evidence of recovery; a control-browser skill is unavailable. Earlier cloud browser file navigation was rejected by HTTP/HTTPS-only protocol policy, and authentication checking was auto-review rejected. No browser install, raw protocol, token-bearing URL, authentication bypass or alternate file-transfer workaround was used. The hosted preview preserves owner-only access; a public test copy was not authorized/created.

GitHub lookup again returned 404 (absent or inaccessible). There is no verified GitHub remote commit. Source is backed up through the Site source workflow and downloadable Git history, which are distinct from GitHub.

## Manual test checklist

- [ ] Open /3d/ on an authorized browser; check visible neighbourhood and behind-player framing.
- [ ] Explore first: movement, diagonal speed, sprint exhaustion and camera drag/Q/E/R.
- [ ] Try simultaneous joystick+sprint+look on Android; cancel gestures and rotate mid-drag.
- [ ] Walk into each wall and use both shop doorway directions; inspect camera clipping.
- [ ] Finish Runner mode by capture and survival; verify pause and replay.
- [ ] Lose sight around a house, then hide in a marked zone; check proximity has no exact position marker.
- [ ] Inspect parked keke model; confirm it has no driving prompt.
- [ ] Check low/sharper settings and record measured FPS on affordable hardware.
- [ ] Build/install experimental Android package only after browser acceptance.

## Follow-up validation and phone-delivery kit

On 2026-10-16, the clean checkout was verified at `bf0955a22d9a29c3d0e254526b058e66735c87d0` before changes. All 22 Canvas groups, standalone/native-source checks and 12 3D tests passed again. Both builds completed. Three new Python HTTP delivery tests pass: root opens /3d/ and dependencies return successfully; the 0.3 fallback is byte-exact; source, traversal and directory-listing requests are refused. These tests start an ephemeral loopback test server and do not run a graphical browser.

No rendering or gameplay implementation was changed. The follow-up adds `serve-phone-test.py`, `Start-Phone-Test.cmd` and `PHONE_TEST.md`; the downloadable phone kit contains prebuilt assets and requires only Python on the serving laptop. No Node/npm install or preview authentication is required to use the kit. Its Windows launcher, LAN reachability, firewall prompts and real Android gameplay still need owner testing; only its cross-platform Python HTTP handler was exercised here.

The managed environment remains without the required control-browser skill. Its Sites instructions require skipping graphical QA in this case. No preview server or alternative graphical test path was improvised. GitHub metadata again returned 404. Automatic approval review also rejected opening GitHub in the cloud browser for a renewed authentication/repository investigation; no bypass or alternate browser attempt followed. Secure GitHub authentication, repository creation, history push and remote SHA verification remain pending.

## Unity District / interim human art follow-up — 2026-10-17

Active branch: work/district-character-art-0.6, based on preserved f8047abe6b4c28e1fc88b1a43ccb71d9798f0128. The interrupted art workspace had been removed by automated maintenance; the source helper recovered f8047abe and its history, and the complete validation ZIP was recovered before further work. The unfinished map edits were restored from the recorded working state in an isolated worktree.

All 22 Canvas regression groups and standalone/Android source checks pass. All **17** 3D tests pass (the prior 12 plus 3 district-navigation/collision tests and 2 articulated-character tests). The new tests check navigation beyond the former grid limits, 10 connected destinations, all six hiding centres, open courtyard gates, new object/perimeter collision, adult-scale geometry, hinge parentage, running knee flexion and exact paused-pose preservation. Capture/survival/LOS/head-start tests continue to pass.

`npm run build`, Canvas Android asset preparation and the three Python HTTP delivery tests pass. Preparing that asset does not compile/install an Android application. The locally bundled browser runtime builds without a CDN dependency. Both earlier 3D and Canvas 0.3 fallbacks remain exact copies. Canvas root source remains byte-identical to the 0.4 checkpoint.

Babylon NullEngine without text signs measures **290 meshes / 53,861 vertices** for the expanded district and eight characters. Tests cap that no-label scene at 320 meshes / 60,000 vertices. These caps are source budgets, not GPU/device performance evidence. The scene is heavier than the original prototype; actual frame rate, overdraw and memory need measurement on affordable Android hardware.

No actual graphical browser or physical Android pass occurred. The managed Sites environment has no control-browser skill; its instructions require skipping graphical QA rather than improvising another browser path. The tests do not produce WebGL pixels. Signs, face appearance, visible animation, floor/foot contact, roof geometry, camera framing and mobile screen layouts need owner review. Characters are interim procedural rigs, not professionally sculpted/skinned final assets. See ART_DIRECTION.md for the replacement plan. No APK or GitHub push is claimed. The prior secure authentication attempt stopped after repeated Google verification; it was not restarted during this visual sprint.

Manual additions: inspect faces and behind-player silhouettes, walk/sprint/stop/turn, pause during running, market trader poses, all outer roads and gates, shelter/roof camera clearance, old-build fallback links, and capture/survival in the expanded district. Resolve observed defects before more map growth, imported character assets or keke driving.

## Street Chase 0.7 — 2026-10-17

See STREET_CHASE_0.7.md for changed running/sprint/chaser tuning, camera, original Web Audio synthesis, procedural character refinements and two visible parked keke. The prior 17 tests plus four energy/feedback tests, four audio/PCM/lifecycle tests and two actual-main-script NullEngine/DOM lifecycle checks give 27 passing 3D tests. All 22 Canvas groups, packaging/native-source checks and three HTTP delivery tests also pass. No browser pixels, speaker playback, physical Android performance, perceptual realism or subjective fun are verified. No APK or personal GitHub synchronization is claimed. Source scene budget remains below 320 meshes/60k vertices without labels.

## Solo Chase 0.8

See `SOLO_CHASE_0.8.md` for the authoritative latest boundary. New tests cover timed/contextual/witnessed disguise changes, memory retention, close-range recognition, crowd LOS, approximate hearing, full-duration/capture rounds in both difficulties, six-minute population routes, actual main-script touch/change/replay handlers under mocked DOM/NullEngine and an audio-resume race. No GPU pixels, real sound or physical phone tests were performed. Earlier counts below/above describe older releases.

## Safe Chase 0.9

Latest verification details are in `SAFE_TEAM_0.9.md`. 55 current game tests and four isolated Colyseus transport tests, plus preserved Canvas/native-source/HTTP checks, are separate from graphical/physical Android acceptance. Source scene budget is 317 meshes/57,681 vertices without signs, or 346/61,886 with the second chaser. The real main script runs under mocked DOM/Babylon NullEngine; the local room tests use simultaneous Node SDK clients. Neither is a real graphical browser pass. No APK, public game server, paid hosting or verified personal GitHub push is claimed.
