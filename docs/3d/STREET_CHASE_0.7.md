# CHASE AM! — Street Chase 0.7

Continue Unity District, THE BLUES, on branch `work/chase-energy-0.7`, based on `c2710a9de3bab85b816ccd504a9d200aa384fe33`. The earlier art branch and checkpoint/unity-0.6 remain intact. Do not reset previous work or touch other THE BLUES projects.

## Implemented changes

- Default movement is a 4.8 m/s run; sprint is 8.2 m/s. Rendered motion uses actual displacement, so legs/footsteps settle when blocked. Updated hip/leg extension, knee lift, bent elbows, ankle/toe-off, torso lean and gait cadence distinguish running and sprinting.
- Sprint gently widens the third-person camera field of view and increases follow distance. Collision ray checks remain. Reduced camera motion disables these changes; no camera shake or head-bob effect was added.
- A 2.4-second head start with the chaser seven metres behind replaces the earlier four seconds/twelve metres. This keeps a running player within initial sensing range, fixing the calm opening where the opponent never acquired sight. Pursuit speed is 5.4 m/s and patrol speed 3.1 m/s. This is a tuning candidate, not owner-approved balance.
- Faces have smaller eyes/irises and refined lids, nose bridge, cheeks and lips; hair shapes, tapered thighs/calves, hero fingers/thumbs and shoe laces improve the interim silhouette. Distant NPC geometry uses cheaper subdivisions and reduced microdetail. Warm directional fill adds depth without shadow maps. These are still procedural interim figures, not final authored/skinned production characters.
- Original local Web Audio synthesis provides chase percussion/bass, footsteps, countdown pips, danger tones, close-range heartbeat-like thumps and outcome motifs. Light synthesized air/bird ambience supplies a quiet street layer. No external audio files, recorded voices, copyrighted tracks, paid API or speech service is used. These are synthetic cues, not recordings of a Nigerian market.
- Sound begins only after a player action. Menu music/volume controls and an in-game mute button are present. Pause/blur/menu stop scheduled voices; replay reuses one AudioContext. Unsupported/denied audio falls back to gameplay without sound.
- General danger callouts include “I SEE AM!”, “RUN O!” and “GOOD CORNER · STAY QUIET”. No exact chaser position marker is exposed. LOS, sight memory, hiding and countdown/capture/survival rules remain.
- Two original parked keke: one just ahead/right of the spawn, one at the bus-stop junction. Added front nose/windscreen, seats, mirrors, lamps, three wheels/hubs and large rank signs. The engine test projects the first keke centre into the initial camera frame. This is geometry evidence, not a screenshot or proof the owner noticed it. Neither keke moves or can be driven.
- Three roadside umbrellas, food/cleanliness signs and retained compounds, markets, kiosks, bus stop and cables strengthen the fictional district. Walking neighbours yield sideways near running actors; traders turn toward nearby players. These are lightweight reactions, not a full crowd simulation or shop interactions.

## Verification and limits

27 3D/audio/feedback/main-lifecycle tests pass, alongside 22 Canvas groups and packaging/native-source checks. Three HTTP delivery tests pass. The actual main script is executed with real shared rules and a Babylon NullEngine, mocked DOM events and unavailable audio: exploration, movement, pause/resume, capture and replay run through its UI handlers. These checks do not create WebGL pixels. Web Audio scheduling uses a fake clock/context; actual output has not been heard in a real browser or on a physical phone. PCM buffers are deterministic, finite, non-silent and below clipping; this does not establish sound quality, latency or subjective fun.

The no-label NullEngine scene stays within the existing 320-mesh/60k-vertex budget at 307 meshes and 57,177 vertices after merging keke details and reducing distant NPC microdetail. A source budget is not measured FPS, GPU load or Android memory usage.

The owner previously reported that the 0.6 third-person view/character/neighbourhood could be seen. That is owner feedback about 0.6, not agent verification of 0.7. The managed environment still lacks the required control-browser skill, so its Sites instructions require skipping graphical QA. Physical Android graphics, audible playback, visual character appeal, multi-touch/sound interactions and balance remain unverified. No APK was built. GitHub synchronization remains unverified and the stopped authentication investigation was not restarted.

## Owner acceptance checklist

1. Open the standalone HTML in Chrome/Edge; leave Sound/Chase music enabled and choose Explore First. Audio starts after ENTER THE STREET. If silent, tap the sound button once, check volume and browser/site mute settings. Audio failure must not prevent movement.
2. A yellow keke should be ahead on the right; find the second by the bus stop. Inspect the three-wheel shape from both sides. No driving prompt should exist.
3. Test WASD/joystick run and held Shift/SPRINT. Check run/sprint posture, foot sliding, turn responsiveness and camera clearance. Compare Reduced camera motion.
4. Start Solo Runner. The chaser should acquire a moving runner soon after the short head start. Listen for the change in tension and read the callouts. Break sight around corners and use marked cover; ensure hidden player tracking remains fair.
5. Pause, mute, change volume, switch away/return, restart and replay several times. Check that no old music or effects continue after pause/mute. Try disabling music while keeping effects.
6. Finish capture and survival rounds. On Galaxy A14 or comparable hardware, record browser version, FPS, orientation, visual/audio defects and whether the chase is enjoyable before increasing difficulty.

Preserved fallbacks: earlier Unity 0.6 under /legacy/unity-0.6/, earlier 3D 0.5 under /legacy/3d-0.5/, Canvas 0.3 under /legacy/0.3/. The hosted root remains unchanged Canvas 0.4. Keep all downloads and Git history.

## Next milestones

First: owner graphical/audio/device acceptance and observed defect fixes. Then replace procedural figures with original, licensed, professionally authored skinned GLB humans using the adapter plan in ART_DIRECTION.md. Preserve per-agent LOS and last-known memory for future 1 runner vs 2 chasers; aggregate warnings without revealing exact positions. Survival/team modes need separate AI-pressure/escape-balance tests, not additional active opponents in this build.

Keep later disguises/crowd blending, playable Chaser, enterable businesses and driveable keke as separate tested migrations. Future non-lethal decoys/search aids/brief boosts should serve the chase loop; no firearms or combat system was introduced. Sponsored shops and vehicles still require authorized fictional-to-approved identity swaps and clear advertising identification. Do not let these delay the fun/acceptance gate.
