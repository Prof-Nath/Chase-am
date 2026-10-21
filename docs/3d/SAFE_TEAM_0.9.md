# CHASE AM! — Safe Chase 0.9 handoff · THE BLUES

Branch: `work/safe-team-0.9`, based on Solo Chase 0.8 `a1eb0c6f1cae26e02d987311496e5ddeb84d04d4`. The working tree was clean; 0.8's 44 3D tests passed, its history bundle verified, and the previously restored source rebuilt offline with byte-identical output. `checkpoint/solo-chase-0.8` and a separate worktree preserve it. Its exact standalone hash remains `4edc08fbdd9e2fa76d5abc64d77909f11ed754a4d487008f0b30ad6381fd3ce1`. Canvas 0.3/0.4 and every earlier 3D milestone are retained. Do not touch other THE BLUES projects.

## Playable implementation

### Safe Zones

No capture-protected Safe Zones existed in 0.8; green hiding areas were camouflage only. 0.9 adds separate blue **◇ +** rest areas, with three possible locations and two active each round. Active choices rotate on each replay in the current session. Rotation is not persistent across a full browser reload. Classic Solo keeps the old 1v1 rules with Safe Zones disabled; Explore has no chase. Safe Zone Chase is 1v1 against AI; Two Chasers Lab is an experimental offline 1v2.

Entering an active zone automatically begins protection. Maximum stay 18 seconds; maximum cumulative protection budget 24 seconds per round; maximum two visits; global cooldown 40 seconds after leaving/expiry. Passing through consumes a visit too: this is a balance candidate for owner testing. When a stay expires, standing in the zone cannot automatically reactivate protection after cooldown: leave before returning. Time continues, opponents continue searching and outfits/recognition remain active. Ordinary hiding never grants capture immunity.

While protected, stamina regenerates faster. The HUD shows **SAFE ZONE NEARBY**, remaining protected time/reserve, cooldown or spent state. Ring colour/brightness and a labelled symbol distinguish active, occupied and unavailable zones; the HUD also changes. Entry and expiry have original synthesized cues; the last five seconds have pips and music tension softens. There are no new recorded voices or speech-service calls.

Leaving or expiring gives 1.25 seconds of exit grace; this is not renewable by lingering. Two visits bound it to at most 2.5 extra seconds. Protection never pauses or extends the match clock. A protected runner may legitimately survive the final seconds; protection occupies at most 26.5 seconds of a normal 90/120-second round, not an entire round. Public rest locations have multiple tested walkable approaches. Chasers that can see a resting runner patrol separate exit approaches; agents are not physical blockers of the human. They may intercept afterwards. This does not prove camping is balanced in human play.

### Two-chaser prototype

One human Runner versus two AI Chasers is selectable as **TWO CHASERS · LAB**. Each chaser has its own sight, sound cooldown, last-known point, memory, route and patrol index. Neither receives hidden runner coordinates automatically. An actual sighting may send a coarse search-cell report to an otherwise uninformed teammate, at most once per six seconds, lasting 1.2 seconds. Reports do not follow subsequent hidden movement. Sight recognition and witnessed outfit descriptions are shared team knowledge; sharing clothing does not supply live coordinates. Both agents can tag, obey walls and stop during pause/countdown. Mild chaser separation reduces stacking; NPCs are not dynamic collision obstacles.

Individual pursuit is 0.35 m/s gentler than the selected 1v1 difficulty (Street 5.05, First 4.65), compensating partly for the extra opponent. This is provisional tuning, not accepted difficulty. A scripted legal runner can complete a 120-second two-chaser round with finite stamina; other sampled strategies were caught. The driver knows agent perception/distance for choosing sprint, so this is reachability/rule evidence, not proof of human fun or accessibility.

The second avatar is allocated once and reused; Classic/Explore hide it. Source scene budgets with labels disabled: Classic/Safe baseline **317 meshes / 57,681 vertices** (retains the <320/<60k cap); 1v2 **346 / 61,886** (separate prototype cap <360/<65k). Sign textures, draw calls, actual device memory and frame rate are not measured by this test. Do not multiply high-detail actors to reach 3v3 without profiling.

### Identification, atmosphere and retained mechanics

Blue-associated runner clothing has an original diamond badge; red-associated chaser clothing has twin stripes. These are clothing geometry, not overhead markers or wall-revealing indicators. Changing into civilian outfits hides the runner badge; witnessed/recognized disguises still fail. No friendly player markers or pre-match character-picker UI is implemented.

The 0.8 changing points, four colour outfits, cooldowns, crowd checks, hearing, hiding, camera, locomotion, finite sprint stamina, six NPC routines, capture/timeout and audio lifecycle remain. Replay now immediately clears stale Safe Zone HUD state. A fictional POS sign enriches the existing repair kiosk; no transaction system exists. Both visible keke remain parked and undrivable. Character models remain interim procedural humans; there is no new imported skin rig or premium facial animation.

## Tested versus unverified

55 automated 3D/rules/input/audio/scene/population/main-script tests pass. New checks cover protection/contact, expiry, recovery, cooldown, no idle auto-entry, bounded visits/reserve, rotation, nearby notifications, reachable exit routes, timer completion, independent AI memory/radio, either opponent tagging, two-agent legal movement, full-duration escape, clothing badges and actual main-script Safe/1v2 UI handlers under mocked DOM/Babylon NullEngine. Classic regression tests remain. Audio tests use fake context/clock and generated PCM, not audible playback.

22 Canvas groups, packaging/native-source checks and three HTTP delivery tests remain required. The release includes exact logs. The optional networking harness has **four separate transport tests** against real local Colyseus/SDK sockets (2/4/6 simultaneous clients, invitations/roles/timers, invalid/replayed input, position filtering, team quick-message rate limiting, held-seat reconnection). These are Node SDK processes on loopback, not real browser/device/internet gameplay. `.ts` runs with Node 24 type stripping; no full TypeScript typecheck or production security audit is claimed.

No graphical WebGL pixels, real sound, screenshots or physical Android gameplay have been verified. The managed Sites environment still lacks control-browser; its instructions require skipping browser QA rather than installing/improvising another path. Owner playtesting is required before acceptance or expansion. No APK was built: Java exists, Android SDK/Gradle/adb remain absent. `android:prepare:3d` prepares experimental HTML only.

## Explicitly not delivered

- Playable 2v2/3v3, AI Runner teammates, rescue, mission checkpoints or escape-gate gameplay. Team contracts/eligibility are tested pure functions and documented in `MULTIPLAYER_0.9.md`; Survival is the playable objective.
- Internet gameplay/UI, public server, hosting account, paid compute, payments, working invite links in the game, voice chat, Bluetooth/Wi-Fi Direct integration, or a verified APK.
- Real rigged character replacement, new recorded Nigerian voices, drivable/NPC keke, new districts or real-sponsored shops.
- Verified personal GitHub push. The previous authorized read still returned 404 (absent/inaccessible); this sprint did not repeatedly reopen blocked authentication. Private preview source synchronization is a different service.

## Owner acceptance checklist

1. Open 0.9 standalone in Chrome/Edge or use the same-Wi-Fi Play Kit on Android. Choose **Safe Zone Chase → Enter the Street**; the click unlocks sound. Default first rest zone is straight along Unity Road beyond the market junction. Look for blue **◇ +**, not the green hide rings or purple changing points. Third-person controls are unchanged.
2. Enter, read the protection countdown and stamina recovery, leave and check cooldown. Let a stay expire; verify exit grace is brief and lingering does not restore protection. Check both active/unavailable locations after replay. A quick pass through uses one visit—report whether that feels fair.
3. Try capture/contact before, during and after protection. Confirm the main timer never pauses. Finish capture and survival rounds; use First Chase before Street Chase if needed.
4. Select **Two Chasers Lab**. Inspect both avatars, separate pursuit routes, behind-wall search, crowd camouflage and witnessed changes. Ensure no marker reveals hidden runners. Confirm pause, app switch, replay and Classic mode remain usable.
5. Test three-finger joystick+sprint+camera, walls/doors, portrait/landscape, sounds/mute/replay and NPC routines. Record phone/browser versions, settings, FPS after one minute and several rounds, crashes and exact defect steps. The Galaxy A14 is an acceptance target, not a verified device result.

## Next session

First inspect the actual current SHA/deployment and owner observations; retain this branch/checkpoint and all earlier downloads. Fix observed Safe Zone/camera/touch/AI defects and measure phone performance. Refine visit policy/camping from play evidence, then consider Stage B 2v2 AI. Networking must first pass multiple real graphical clients across devices/networks with authoritative disguise and privacy tests, latency simulation and abuse controls. Preserve offline solo permanently. Read `MULTIPLAYER_0.9.md`, `network-lab/README.md`, 0.8 rigged-asset review and keke roadmap. Restore/push the full-history bundle to private `Prof-Nath/chase-am` only through authorized official authentication and verify the remote tree/SHA. Do not force-push or modify other projects.
