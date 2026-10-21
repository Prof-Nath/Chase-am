# CHASE AM! — Visual Sprint 1 review candidate

THE BLUES · October 19, 2026 · Owner acceptance pending

## Open and inspect

The candidate adds `/3d/showcase.html` with front, side, back, face inspection, walking, jogging, sprinting, outfit tint changes, pause and a previous-player comparison. It loads exactly the same new GLB and animation adapter as solo gameplay. `/3d/` remains the playable street. Low disables mapped shadows, Medium uses a 512px map, High a 1024px map. The procedural classic remains selectable and is used on import/GPU capability failure; an in-game label identifies the selected path.

In the downloadable kit, run `Start-Phone-Test.cmd` on Windows with Python 3. Open the printed laptop LAN address on a phone on the same trusted Wi-Fi. The prebuilt kit does not need Node or an asset CDN. Standalone HTML files may open directly in desktop Chrome/Edge; Android file handlers may require the HTTP kit instead. In standalone showcase files, open the separate playable HTML manually if the relative Play link cannot resolve.

## Diagnosis

The previous asset pipeline uses Quaternius `Superhero_Male_FullBody`, a stylized muscular base. Its prototype clothing is produced by assigning body triangles to colour regions, with small normal offsets. It is not a separately modelled jacket or trousers. The derivative reduces skin/hair/eye textures to 512/256/128px. The player can import the skinned asset while all surrounding people remain procedural. The daylight setup lacks mapped shadows and the camera is about 6.3m behind the player. GPU capability checks or asset import failure switch the player to the classic procedural figure. The owner's actual phone rendering path has not been observed; fallback is a possibility, not a proven cause of their feedback.

## Actual change

A different clothed character replaces the default visible player: Grab3D Casual Man, with jacket, sweater, jeans, trainers, face, hair, beard, hands and finger skeleton. Its native 54-bone walk/run tracks remain attached to their original skeleton. The source GLB has 244,257 triangles; derivatives retain 26,033 hero triangles with 1024px maps, and 7,998 crowd triangles with 512px maps. The source page's static variant has a different triangle count; the receipt records the actual downloaded rigged file.

Garment material partitions allow shirt/jacket tint changes without recolouring face/hands. Team diamonds/stripes are preserved separately and hidden for disguises. Chasers, runner teammates, two pedestrians and one trader use reusable lower-detail clones with independent skeletons/materials. Other neighbours remain classic. Character lighting is separate from world lighting. Shoe-only world-space grounding limits CPU work; crowd samples at 10Hz. The previous Quaternius GLB is retained and can be compared in the showcase. The connected 1v1 lab explicitly retains its previous Quaternius visual path.

No movement, collision, Safe Zone, rescue, audio, AI, map, parked-keke or server rules were redesigned. Base checkpoint is `e36e48cd1115dd067f7d7e7b8fd5208c1b8a9a36`, which includes Android beta 2 team repairs. Android packaging/install work remains separate.

## Licensing and reproducibility

Model: https://grab3d.com/models/characters/man/
Rigged download: https://grab3d.com/dl/man-rigged/man-rigged.glb
Publisher license: https://grab3d.com/dl/man/LICENSE.txt
Publisher manifest: https://grab3d.com/dl/man/manifest.json

The publisher dedicates models/textures to CC0-1.0, allowing commercial use and redistribution. The retained license discloses an AI-assisted Meshy base cleaned in Blender. Do not describe this as commissioned original Nigerian character art. `assets/characters/grab3d/ASSET_RECEIPT.json` records source/derivative SHA-256 hashes, byte sizes and geometry budgets. Optional build tools are under `scripts/visual-character/`; the game builds from committed GLBs without downloading anything. Asset conversion needs Python with NumPy/Pillow and meshoptimizer 1.0.1, which is optional authoring tooling, not a runtime dependency.

## Evidence and limits

`character-comparison.png` contains CPU renders of the actual imported mesh, skinning pose and textures at equal scale. These are not gameplay screenshots or GPU validation. Browser graphical QA was unavailable in this run. No phone FPS, memory, thermal or visual acceptance result is claimed. Automated checks cover imported geometry, native skeleton/animation, pause, finite skinned positions, grounded shoes, garment-only disguise tinting, independent crowd skeletons and the preserved game rules.

Still unfinished: Nigerian faces/hair/outfits; distinct female characters; facial animation; polished idle, stop/turn/interaction clips; separate authored jog/sprint; foot IK and sliding review; diverse crowd silhouettes; trader gesture adaptation; final camera/lighting review. Idle currently holds a walk pose; jog/sprint share the run cycle with cadence changes. The current imported character is a review candidate and does not yet satisfy the whole art brief. Owner visual approval is required before Sprint 1 is complete.

## Preserved future roadmap

2. Expand connected Nigerian streets, markets, compounds, enterable buildings and street activity.
3. Improve Safe Zone markers/wayfinding/entrances and add drivable keke interactions.
4. Add original melodic chase music with structured melody, bass, percussion and tension; use Blue Studio only after verifying export.
5. Integrate and balance, test real Android devices, finish private-beta acceptance and prepare production.

These future sprints are preserved, not implemented here.

## Recovery and source handoff

Development remains on `work/visual-human-sprint1-20261019`. Source history and previous assets remain recoverable in the full Git bundle. No recovery-session branch, GitHub default branch, existing tag, APK or history was force-updated. The personal GitHub repository still exposes only `main` at the last check, and the base source commit is not available there. Direct branch synchronization is pending Work 1's recovery; use the included bundle to fast-forward the visual branch once that history exists. Sites source synchronization is a separate operation and must not be presented as GitHub synchronization.
