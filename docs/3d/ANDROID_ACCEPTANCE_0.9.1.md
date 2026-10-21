# CHASE AM! 0.9.1 — owner Android acceptance

No physical phone or graphical gameplay acceptance has been completed by this session. Leave the boxes unticked until observed. This is a browser test, not an APK.

## Play without preview sign-in

Download `CHASE-AM-Safe-Chase-0.9.1.html`. Try Android Files/Downloads → Open with Chrome. A file viewer may show text or refuse WebGL; use the supported Wi-Fi kit if so. The game embeds its engine, human GLB, PNGs and animation clips and has no game login or CDN request.

Wi-Fi alternative: extract `CHASE-AM-Safe-Chase-0.9.1-Play-Kit.zip` completely on a laptop with Python 3. Connect phone/laptop to the same trusted Wi-Fi and run `Start-Phone-Test.cmd` (Windows) or `python3 serve-phone-test.py --lan`. In phone Chrome open the printed laptop IPv4 address ending `:4175/3d/`. Do not use the phone's 127.0.0.1. Keep laptop awake; stop the server after testing. This is local delivery of offline solo, not a multiplayer session. No router port forwarding or sign-in is needed. The kit contains built files; no Node installation is needed.

Hosted private alternative: https://chase-am-first-chase.prof-nath.chatgpt.site/3d/ . Keep the audience private. Use local delivery if authentication loops; do not retry login for the local build.

## A — loading, human model and controls

- [ ] Select mobile-low graphics and Explore First. “Human rig ready · preview art” appears; otherwise record the fallback message. The street and human model appear without a blank canvas.
- [ ] Inspect face, skin, hair, hands, clothing and shoes from front/side/back. Report missing textures, stretched limbs, T-pose, seams, unexpected translucency or reversed faces. Athletic proportions and fitted prototype clothing still need approval.
- [ ] Left stick moves, right drag looks, third finger holds SPRINT. Release each separately; no movement remains stuck. CENTER VIEW goes behind the player's facing.
- [ ] BLEND produces slow walking; regular movement jogs; SPRINT has a distinct gait/lean. Stop and turn repeatedly. Inspect feet for sinking/floating/sliding. Pose blending/ground correction are not full IK.
- [ ] Walk against a wall, around both keke, through Sabi Mart's doorway and past market stalls. Player/camera should respect solid obstacles. Neither keke has driving controls.
- [ ] Pause/resume, switch apps and return, rotate during a drag. Inputs release and time/animation pause. Test portrait and landscape; buttons/text remain reachable.
- [ ] Compare Lightweight classic. Record FPS after one minute and after three rounds for each model. Record stutter, heat or crashes; FPS text is not a battery/memory measurement.
- [ ] Enable sound after ENTER THE STREET; hear footsteps, music and danger cues. Mute, pause and background the page; sound should stop. No recorded Nigerian voice is promised.

## B — chase, clothes, crowd and Safe Zones

- [ ] First Chase difficulty / Classic: remain idle to be caught; replay resets. Then attempt survival. Timer reaches a result; no endless match. Break sight around a compound: search should use last-seen information, not follow through walls.
- [ ] At a purple changing point stand still and CHANGE (1.6 seconds). Moving cancels. Clothing changes, skin/hair stay fixed, back diamond disappears for civilian outfits. A witnessed change remains recognized.
- [ ] Change unseen and BLEND with two neighbours nearby. Identity cover is limited to 20 seconds, and close contact still exposes you. No magical invisibility.
- [ ] Safe Chase first round: follow the main road from spawn towards the blue ◇ + Unity Community Rest area (roughly 42 metres ahead). HUD says SAFE ZONE NEARBY before entry. Grey areas are inactive; green circles are ordinary hiding.
- [ ] Enter an active rest area: distinct protected HUD/countdown appears, stamina recovers, nearby chaser contact does not capture, match time continues.
- [ ] Stay through expiry (18 seconds maximum); exit-grace lasts 1.25 seconds, then ordinary capture applies. Standing inside through cooldown must not reactivate protection. Exits remain walkable.
- [ ] Leave, wait 40 seconds, return for visit two: at most the remaining six seconds after a full first stay. Reserve is 24 seconds total plus bounded exit grace; no third visit. Passing through consumes a visit too. Report camping/fairness.
- [ ] Two Chasers Lab shows two opponents, either can tag, pursuit follows streets and pauses. Replay repeatedly without new freezes; return to Classic hides the second actor. This is offline experimental 1v2, not online play.
- [ ] Finish capture and survival attempts; confirm outcome screen, replay and main-menu navigation. Record whether escape feels challenging and fair; scripted tests do not decide fun.

Report: phone model, Android/Chrome versions, orientation, quality, selected character, mode/difficulty, FPS after 1 minute / 3 rounds, passed/failed boxes and exact reproduction steps. Screenshots/recordings are useful for art defects; never send passwords or authentication codes. GPU reset recovery is tested synthetically only; no need to force a phone crash.
