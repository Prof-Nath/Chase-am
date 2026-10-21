Latest continuation: Safe Chase 0.9 on `work/safe-team-0.9`; read `docs/3d/SAFE_TEAM_0.9.md`, `docs/3d/MULTIPLAYER_0.9.md` and `network-lab/README.md` first. Earlier entries are historical. Preserve all milestones. Graphical/audio/physical Android acceptance and personal GitHub synchronization remain unverified.

Latest continuation: Solo Chase 0.8 on `work/solo-disguise-0.8`; read `docs/3d/SOLO_CHASE_0.8.md` and `docs/3d/RIGGED_ASSET_REVIEW_0.8.md` first. Earlier reports below are historical. Preserve every checkpoint. Graphical/audio/physical Android acceptance remains pending.

Latest follow-up: work/chase-energy-0.7; read docs/3d/STREET_CHASE_0.7.md (or STREET_CHASE_0.7.md from this folder). Preserve Unity 0.6 and all preceding branches/builds.

# Continue from Unity District / interim character milestone

Branch: work/district-character-art-0.6, based on f8047abe6b4c28e1fc88b1a43ccb71d9798f0128.

Read ART_DIRECTION.md and the latest TEST_REPORT.md section. Character geometry/pose logic lives in prototype-3d/character.mjs; map data is world-data.mjs; renderer is scene.mjs. Shared rules retain the prior chase logic, with a map-bounds-derived cached navigation grid. Do not replace the gameplay engine.

Preserved checkpoint/pre-art-3d-f8047ab and previous branches keep the earlier game. preserved/third-person-0.5.html is the exact original standalone (SHA-256 581ecc2dcfae817ab5f8e9b1e0d3c00901b58af94dd60693752f433f298c6c46), hosted under /legacy/3d-0.5/. Canvas 0.3/0.4 remain preserved; root Canvas files are unchanged. Keep all checkpoints and source bundles; never force-push.

Use npm ci for a fresh checkout, npm run build, npm run android:prepare, npm run test:all and python3 tests/phone-server.test.py. The Android command only prepares the retained Canvas wrapper asset for its source check; no APK exists. 3D Android packaging remains deferred until real browser acceptance.

First next task: owner graphical test with the offline HTML or Wi-Fi kit. The managed environment has no control-browser skill, so engine tests must never be described as visual verification. Current characters are interim procedural art; follow the replacement plan for professionally authored skinned GLB humans and crowd LODs. Driving, richer NPC routines, clothing disguises and playable Chaser stay separate tested milestones.

Reuse Site project appgprj_6ad2553ccc3c8191a617c3fd867befcc and its owner-only audience. GitHub Prof-Nath/chase-am remains unverified and unsynchronized. Authentication was already attempted through official secure handoff and stopped after repeated Google verification; do not restart it without fresh user direction. Do not modify other THE BLUES projects.
