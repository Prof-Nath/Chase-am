# CHASE AM! — Safe Chase 0.9.1 continuation · THE BLUES

Continue branch `work/quality-rigged-0.9.1`, based on verified clean Safe Chase 0.9 `b5b948a79a7465eca53f67bdcb7854e1a05a858c`. Separate worktree: `/workspace/sites/chase-am-091`. Do not reset the 0.9/0.8 worktrees or other THE BLUES projects. Canvas 0.3/0.4 and all older 3D branches/tags remain. The exact 0.9 standalone is now also tracked at `preserved/safe-chase-0.9.html` (SHA256 `03861e1fac1f0def3256734639d9fcb693b5a5d8f81843161e33bb67990c6813`). Release archive CHECKPOINT.json supplies the final source SHA and deployment status.

## Implemented, with verification boundaries

- One genuine skinned human player asset, downloaded from the official free Quaternius packs under CC0. Exact source files, licence receipts and reproducible derivative scripts are preserved. 65 bones, articulated hands, actual human face mesh, separate eyes/eyebrows/buzzed hair, fitted sports shirt/trousers/trainers and an original runner diamond. Five imported clips: idle, walk, jog, sprint, interact. This is an asset-integration milestone, not owner-approved final art. The athletic base proportions and fitted clothing remain provisional. NPCs/chasers remain procedural.
- Runtime retains existing `createCharacter` adapter and renderer-independent rules. Actual travelled speed chooses the gait; clips play in place, smooth transitions interpolate skeleton poses, pause freezes them, replay resets time/outfit and costume colours never change skin/hair. Civilian disguises hide the sewn back diamond. No overhead enemy marker is added.
- Automated skinned-pose sampling exposed shoe penetration at animation transitions. Baked clip floor offsets and a bounded sole-only correction prevent the sampled mesh sinking through the ground (within 2.5 cm test tolerance). A focused regression also caught reuse of already-skinned sole positions, which accumulated deformation; each sample now starts from the original vertex data. This does not solve foot IK or establish visually natural contacts. It needs camera-side inspection on a real device. Sampling the small shoes mesh avoids CPU skinning the whole hero each frame.
- Human asset is about 1.30 MB; all three textures and clips are embedded in the standalone bundle. Texture dimensions are bounded at 512/256/128. Core and glTF loader are both pinned at 9.31.0. No CDN/model request, paid tool or account is required at runtime.
- Character menu offers the preserved Lightweight classic model. GPUs without sufficient bone texture/uniform capability and failed asset loads retain that fallback. Actual GPU texture decoding/shader compatibility remains unverified here. The managed renderer has no graphics browser capability.
- Source review found no application-level graphics-context recovery flow. A lost context now pauses match/AI/time/audio, clears held controls and blocks restart/resume. Resume becomes available only after the engine signals completed restoration. It never resumes automatically. Synthetic event/engine-observable tests verify this flow; actual driver loss/recovery remains unverified.
- Long technical/rule notes are folded into a menu disclosure. Core objectives and start/controls remain visible. No new area, obstacle, major system, gameplay balance or sound was added.

## Preserved gameplay

Existing 1v1 Classic, Safe Chase, Explore and experimental Two Chasers Lab retain movement, sprint/stamina, follow-camera collision, AI sight/hearing/search, recognition/witnessed changes, crowd blending, six NPC routines, sounds, timer, capture/survival and replay. Both keke remain parked and undrivable. The district's shops, market, POS, gates, poles/cables, bus stop, routes and enterable Sabi Mart remain unchanged.

Safe Zones: 18 seconds maximum per stay, 24-second reserve, two automatic-entry visits, 40-second cooldown, faster stamina recovery, nearby/countdown/expiry notifications, must leave after expiry. Match timer always runs. Each exit has 1.25-second grace (at most 2.5 extra seconds over two visits), separate from the 24-second reserve. Passing through consumes a visit. Automated protection/capture/expiry/recovery/cooldown/no idle refill/finite-match/exit-route checks pass; human camping/balance acceptance is pending. No tuning was justified without graphical/owner evidence.

The four-test local Colyseus lab and 1v1/2v2/3v3 contracts are preserved. Real loopback SDK sockets are separate from graphical/browser internet multiplayer. No public backend, paid hosting, live browser networking, 2v2/3v3 AI teams, rescue or driving was activated. Read MULTIPLAYER_0.9.md and SAFE_TEAM_0.9.md for their limits and future roadmap, including Wi-Fi/hotspot, Bluetooth research, sponsored businesses and keke driving.

## Tests and measurements

The release includes exact logs. Baseline: all 55 0.9 3D tests passed before changes. Final suite: 62 passing 3D tests, including real GLB parsing/skinning/pose, weights/embedded-asset structure, outfit/fallback and context-loss checks. The 22 Canvas regression groups and packaging/native-source checks pass; three phone HTTP delivery tests and four local Colyseus transport tests pass. Logs preserve the exact output.

Human scene without labels: 327 resident meshes / 66,928 resident vertices; 60,288 active vertices (the disabled original avatar stays allocated for fallback). Human hero: 9,247 vertices. Two Chasers adds 29 meshes / 4,205 vertices, within the explicit <360 mesh / <75k resident-vertex evaluation caps. These are source counts, not measured draw calls, memory, FPS, thermal or battery results. Classic retains prior <320/<60k budget; NPC detail/count was not increased. Do not infer six full-detail avatars are feasible.

Tests use actual Babylon NullEngine glTF parser, skin matrices and keyframes, but omit texture-image decoding/material rendering. Main-loop tests use real rules/scene with minimal DOM/pointer stubs. Audio checks use fake contexts, not heard output. No screenshots, WebGL pixels, audible playback or physical Android gameplay were observed. Sites skill requires skipping browser QA when control-browser is unavailable; this environment reports the browser capability root missing. Do not improvise a browser workaround or report visual acceptance.

## Play and Android acceptance

Private hosted path: https://chase-am-first-chase.prof-nath.chatgpt.site/3d/ . Root intentionally remains the preserved Canvas version. Owner-only access stays unchanged. The downloadable HTML and Wi-Fi Play Kit avoid preview authentication. Use the new ANDROID_ACCEPTANCE_0.9.1.md checklist. Start Explore / mobile-low graphics, wait for “Human rig ready”, then inspect walk/jog/sprint. Compare Lightweight classic on the same phone.

Android Studio SDK, adb and Gradle are absent; Java alone is insufficient. `npm run android:prepare:3d` prepares the HTML asset for the existing experimental wrapper. No APK has been built/installed/validated. Do not spend on packaging infrastructure before owner gameplay acceptance.

## Preservation and GitHub

A full-history Git bundle plus editable snapshot, built output, exact previous 0.9 recovery ZIP and vendored Linux-x64 root/network dependencies are included in the release ZIP. Test an independent mirror clone/fsck and offline rebuild from the actual final ZIP before delivery. Node/Python/Android SDK are not bundled. Asset regeneration needs optional Pillow; ordinary offline rebuild does not.

A read-only connector query for `Prof-Nath/chase-am` still returned GitHub API 404 on 18 October 2026. Absence and lack of access cannot be distinguished. No login was reopened or workaround attempted. There is no verified personal GitHub push or remote SHA. Sites source synchronization is a different service and must be described separately. Later use official authentication, inspect repository privacy/history, then non-forced branch/tag pushes and ls-remote verification. See the recovery archive's GITHUB-SYNC-LATER.md.

## Next work, in order

1. Owner physical Android acceptance: initial load, actual face/hair/clothing, gait/transitions/feet, camera, joystick+sprint+look, FPS after several rounds, heard audio and Safe Zone chase finish. Obtain model/browser/orientation/settings and exact reproduction steps.
2. Repair observed GPU/controls/art defects; profile low-end phone draw calls, textures, memory and battery before extending the human rig to NPCs.
3. Refine licensed base into original CHASE AM characters, tailored clothing, faces and hair. Add LODs and carefully accepted retarget/foot contacts. Do not call this final art.
4. Complete official private personal GitHub backup when authorized access is available; compare existing history, never force-push or change unrelated projects.
5. Package/test APK only after web acceptance. Preserve offline play and the isolated networking lab; defer public services, extra teams, driving and commercial integrations.
