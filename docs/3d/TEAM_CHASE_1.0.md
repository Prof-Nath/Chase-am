# CHASE AM! — Team Chase 1.0 development prototype · THE BLUES

Continue `work/team-chase-1.0`, based on verified clean 0.9.1 `fc31a39f01fc76a05828e4eb16214baefca27997`. This is a development milestone, not commercial launch approval. The owner has not accepted the graphics. Core checkpoint: `e6a68226484e0d818889f64c69a53eafa7eac904`; the final source/deployment SHA is recorded in the release receipt. Preserve the complete history, every old branch/tag, the exact 0.9.1 standalone and full recovery ZIP. Do not change other THE BLUES projects.

## Implemented offline teams

The existing solo game is extended with selectable **TEAM CHASE 2v2** and **TEAM CHASE 3v3**. Human is one Runner; one/two AI Runners are teammates, against two/three AI Chasers. Existing Safe Solo, Classic, Explore and Two Chasers Lab remain. 3D Solo Chaser is still unavailable; the Canvas fallback retains both solo roles. These offline modes do not support multiple humans on one device.

Movement, clothing/change timers, crowd camouflage, collisions and stamina share `advanceRunner` extracted from the existing rules. Solo still uses its original `tick` path; regression tests protect it. `squad.mjs` owns team survival, perceptions, autonomous runners, capture/rescue and HUD adaptation. It has no Babylon, DOM or networking dependency.

Each Chaser stores separate sight, memory, sound clue and last-known point **per Runner**. Visible targets may be distributed to reduce duplicate pursuit. Search patrols start on different routes. Sight expires; hearing supplies a coarse legal four-metre cell; team radio carries a coarse actual sighting at most once in six seconds. Hidden movement never refreshes a sighting. Chasers cannot read hidden Runner coordinates for movement. AI remains simplified 360-degree LOS/range detection, not a human vision cone or production tactical system. Chasers use cached navigation and bounded separation; actors do not physically block each other.

AI Runners use their own visible threats and short memory, linked street routes, finite sprint, rest areas and clothing points when safe. They can try to help a detained teammate when the optional rescue is enabled. They are still provisional escape policies; their choices are not polished human behaviour. Friendly statuses and approximate directional rescue hints are permitted team information; no enemy overhead/wall-revealing indicators were added. Existing blue diamond/red twin-stripe clothing is reused, and civilian disguises hide the Runner badge.

Survival rules: countdown and Runner head start precede the shared 90/120-second timer. Individual capture removes that Runner from active play. Captured human watches an active teammate while the team round continues. Chasers win when no active Runner remains; Runners win if at least one remains active at timer zero. Capture takes priority in a same-tick tie. Replay resets agents, identities, clothing, budgets and scores. The HUD shows active count, tags, detained teammates and rescue reserve. All agents/time freeze during offline pause.

## Team Safe Zones and rescue

Solo Safe Zone rules were not changed: **18s per stay / 24s reserve / two visits / 40s cooldown**, plus existing 1.25s exit grace. Team matches allocate an independent safety state to each Runner, with the same active locations/rotation. One Runner cannot spend or refill another's budget. Faster stamina recovery, nearby warning, countdown and must-leave-after-expiry remain. AI prefers less occupied rest areas; there is no hard occupancy limit or body-blocking collision. This prevents physical exit blockage but does not establish visually comfortable crowd spacing or human camping balance.

**Optional rescue lab** is off by default. With it enabled, captured Runners are detained at their capture point for up to 20 seconds. An active teammate can stand within 1.5m with LOS and hold RESCUE/F for three uninterrupted seconds, while no visible Chaser is within 3m of the target. Movement/sprint, release, lost eligibility or switching targets resets progress. One successful rescue per team; no token or Safe Zone reserve is refilled. The freed Runner gets 1.25s exit grace. Detention expires into elimination. If every Runner is tagged, the round ends immediately; there is no infinite rescue-wait round. Solo and connected-room rules do not acquire rescue.

## Separate connected 1v1 candidate

Read `network-lab/CONNECTED_1.0.md`. A browser page now uses the existing Babylon neighbourhood and a real Colyseus controller. Private create/join code, opposite role selection, READY, authoritative movement/capture/timer, remote actor interpolation, hidden-position filtering, status and manual held-seat reconnect are implemented. It is deliberately limited to **Classic 1v1**, with Safe Zones, disguises, crowds and rescue off in this lab. The 0.9 isolated room class retains its original safety behaviour and 2/4/6 SDK capacity tests.

Three new integration tests use two independent real SDK sockets, the exact browser controller and actual Babylon NullEngine scenes. They verify fixed HTTP routes, private invites/1v1 restriction, rendered actor positions, shared time/outcome, tagging, stale avatar removal and held-seat reconnection. These are **not two graphical browser clients**. Two-tab graphical/browser protocol/image decoding, Windows launch and physical phone play remain pending. Do not claim internet multiplayer, live six-human play, validated browser networking or public service readiness.

The optional server binds **127.0.0.1 only** and serves three whitelisted built endpoints through the Colyseus router. An early test caught competing raw HTTP listeners returning 404/double responses; routing was fixed. No public listener, cloud backend, tunnel, billing or account was activated. Static Sites cannot run this Node/WebSocket server; the private hosted game remains offline solo/team. Hosted/file-open connection pages explicitly instruct using the localhost kit instead.

## Quality and measured limits

The 65-bone CC0 player, five clips, clothing adapter, floor correction, GPU fallback and model selector are preserved. AI teammates/opponents reuse lightweight procedural models. No extra rigged NPC or final art asset was imported. The fictional Nigerian district, six civilian routines, shop interior, market, POS, gates, power lines and both parked keke remain. No driving/enter-exit interaction or new map area was added. New teammate/rescue feedback is text; no recorded Pidgin voices or new music is claimed.

3v3 with one real skin and labels disabled: **441 resident meshes / 83,358 resident vertices / 76,718 active vertices**; one skeleton. Replays reuse the pools, and returning to solo hides extras. The disabled original hero remains allocated for fallback. Structural evaluation caps are <450 meshes / <85k vertices; these are not draw-call, memory, FPS, heat or battery results. Do not make all agents full-detail skins before profiling. Signs add unmeasured texture/draw overhead.

Measured gameplay samples (`node scripts/measure-team-rounds.mjs`, First Chase difficulty) all ended in Chaser wins: 2v2 rest/west strategies about 66.5/40.35 seconds; 3v3 about 51.95/26.6 seconds including countdown/head start. Scripted full team rounds also terminated legally, and direct timer/capture conditions passed. These limited scripted policies do **not** prove balanced or impossible human play. Escape-AI quality and team difficulty remain open acceptance/tuning work; do not call the mode competitively balanced. No opponent speed/omniscience shortcut was introduced to increase pressure.

## Verification and preservation

Final logs are packaged with the source archive: 72 3D/rules/engine/input/audio/character/main-loop tests, 22 Canvas groups plus standalone/native-source checks, three HTTP delivery tests, four original local room tests and three new socket-to-scene integration tests. The final run/receipt is authoritative. Character tests parse glTF, skin weights and pose samples without decoding images or rendering GPU pixels. UI tests execute actual main handlers with minimal DOM/pointer mocks. Audio uses fake contexts/PCM tests, not heard sound.

This managed environment lacks the required control-browser capability. The Sites skill says to skip browser QA when it is unavailable. No browser workaround, screenshot, physical Android test or audible acceptance was performed. A private deployment success verifies delivery, not visual gameplay. Android SDK/Gradle/adb are unavailable; HTML wrapper preparation is not an APK.

The previous full 0.9.1 backup SHA256 remains `2ae25121edd6320b15e382e08e21dbcc14c8f6e69b057dc4df3d96906a80fa1d`; its exact archive is retained inside the new recovery package. A complete Git bundle, tracked snapshot, prebuilt files, root and network dependency archives, source licences and restore instructions must be included. Restore the final archive independently, fsck refs and rebuild offline; compare all built bytes before delivery. No runtimes/Android SDK are bundled. Do not package transient/untracked files as source.

Personal GitHub `Prof-Nath/chase-am` remains unverified: the connected read still returned 404 this session, which cannot distinguish an absent repository from unavailable private access. Authentication was not reopened. A Sites source push is a separate service. Use official authentication later, inspect private remote history and push without force; never touch another product.

## Next acceptance priorities

1. Run the no-login phone kit/standalone. Verify human appearance, keyboard/touch/camera, actual sound, Safe Solo and complete 2v2/3v3 rounds; profile a Galaxy A14-class phone before judging team size.
2. Try one optional rescue and record whether cues, 20-second detention, three-second hold and camping are understandable. Tune AI escape/search only from measured defects and owner feedback.
3. Open the connected kit in two real browser tabs on a laptop. Verify code/roles, READY, movement, occlusion, capture/time and reconnect. Repair any browser/texture/shader issues before LAN/internet hosting.
4. Add server-authoritative disguises/Safe Zones and latency/reconciliation to the **verified 1v1** connection before browser 2v2/3v3. Preserve the six-human maximum as 2/4/6 formats, not a minimum.
5. Continue original character/clothing/LOD work after art acceptance. Keep larger teams, new districts, nearby Wi-Fi/hotspot/Bluetooth, keke driving and authorized sponsored buildings on their separate roadmap. No real branding or payments until approved.
