# Rigged-character investigation — 18 October 2026

Status: primary-source research only. No purchased/downloaded model or animation is included in 0.8. Procedural characters remain the playable fallback. This review does not claim that any third-party rig has been imported, retargeted, rendered or tested on Android.

| Candidate | Primary source / stated permission | Fit and next action |
| --- | --- | --- |
| Quaternius Universal Base Characters | https://quaternius.com/packs/universalbasecharacters.html — creator identifies CC0, commercial use, humanoid rigs and FBX/glTF; some source/customization content is in paid tiers | Best no-account starting candidate for a separate hero evaluation. Adult regular proportions, original Nigerian faces/hair/clothing customization, not automatic final art. Creator reports about 13k triangles average: exceeds the earlier 6–10k hero target, so inspect actual chosen mesh and create LODs before crowd use. |
| Quaternius Universal Animation Library | https://quaternius.com/packs/universalanimationlibrary.html — CC0 and commercial use; GLB/FBX, humanoid locomotion including jog/sprint | Evaluate only idle/walk/jog/sprint/turn/stop/crouch actions. Do not import the combat/gun content; it does not fit CHASE AM. Free subset and paid Source versions differ: verify the exact downloaded files and accompanying licence. |
| Adobe Mixamo | https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html — FAQ says characters/animations are royalty-free for commercial games; free Adobe ID required | Alternative retargeting source after owner-approved official sign-in. No account was opened. Commercial incorporation permission should not be treated as a blanket permission to redistribute its raw asset library in downloadable source backups; inspect exact terms before inclusion. CC0 route better suits portable source preservation. |

The creator's Quaternius pages link CC0: https://creativecommons.org/publicdomain/zero/1.0/. Preserve each downloaded archive, creator URL, download date, exact licence text, author, file hashes and asset receipt alongside an asset manifest. Confirm rights for textures/accessories separately if they come from another source. Do not silently replace the project's original assets with an unreviewed download.

## Small tested migration

1. Retain `createCharacter / animateCharacter / resetCharacter / setOutfit` adapter. Add a separate skinned-avatar adapter; collision capsules and match rules stay renderer-independent.
2. Author/refine adult facial proportions, appealing features, varied dark skin tones, natural hair and everyday Nigerian clothing; review front/side/behind-camera silhouettes with owner. Keep changes representative and avoid caricatures or unauthorized real uniforms/logos.
3. Convert a single hero plus idle/run/sprint clips into a self-contained GLB. Trim unused clips/bones/materials. Bake locomotion in place and match gait cycle to actual movement; crossfade stop/turn/sprint and pause animation time consistently. Inspect foot contact rather than hiding sliding with extra speed.
4. Validate clothing material slots against the existing four-outfit rules; close contact/witnessed changes must still work. Keep skin/hair independent from clothing. Add a tested loader fallback so a missing GLB never blocks the preserved procedural game.
5. Measure asset transfer size, triangles, texture memory, skeleton count, draw calls and FPS on Galaxy A14-class Android before replacing any NPCs. Use cheaper crowd LODs and shared material atlases, not six full-detail heroes. Existing no-label scene budget is a source check, not a phone FPS claim.

Do not add another engine, paid service, external runtime CDN, new account or download dependency merely to make a realism claim. Owner-accepted character art and phone testing are gates for the eventual replacement.
