# CHASE AM! — safe third-person 3D transition

Confirmed direction: a real Babylon.js scene with the default camera behind the character. This experiment lives on `work/third-person-3d-prototype`, based on the later Canvas 0.4 checkpoint `95473d6cbb90dd538a8150b90f7b6805a2328ee7`. Historical 0.3 commit `205e33e3f1c707832c72849deaa012d357456111`, its branch/tag and downloadable backup are unchanged. No other THE BLUES project was edited.

## Preservation

- Original Canvas root files remain the 0.4 version, byte-identical to the base commit.
- `preserved/canvas-0.3.html` is the exact preserved 0.3 standalone build.
- Hosted root remains the Canvas fallback; `/legacy/0.3/` serves preserved 0.3; `/3d/` serves the separate experimental scene.
- The complete source bundle records all previous commits and tags.
- GitHub `Prof-Nath/chase-am` remains unverified: connected lookup returned 404. No GitHub push is claimed. Do not repeat rejected browser-authentication actions without fresh authorization.

## Engine decision

Babylon.js 9.31.0 is pinned in package-lock.json. It keeps the current JavaScript ecosystem, supports WebGL scenes and programmable cameras, and has internal collision/raycast tools. The prototype uses original procedural geometry and separate X/Z navigation rules rather than introducing a physics plug-in. Only one 3D engine is used. Browser runtime dependencies are bundled locally; no CDN, paid API, external art, textures or network loading is needed to play the standalone build.

Official references consulted:
- https://doc.babylonjs.com/features/featuresDeepDive/cameras/customizingCameraInputs/
- https://github.com/BabylonJS/Documentation/blob/master/content/features/featuresDeepDive/scene/optimize_your_scene.md
- https://doc.babylonjs.com/features/featuresDeepDive/physics/usingPhysicsEngine/

## Source implementation and migration status

| Area | Status |
| --- | --- |
| Genuine perspective 3D scene | Babylon meshes/materials and camera constructed in engine tests; GPU pixels unverified |
| On-foot player and follow/orbit camera | Source and engine/rule tests; graphical usability unverified |
| Keyboard, joystick, sprint, camera drag | Handler tests pass; real multitouch unverified |
| Building collision | Shared radius-aware X/Z rules, matching volumetric mesh bounds |
| Camera wall obstruction | Babylon ray-pick test passes in NullEngine |
| Small street, houses, market and shop interior | Original low-poly source geometry; roofless shop for prototype camera visibility |
| Runner chase, pathfinding, memory, timer, outcomes | Rule tests pass; human playability unverified |
| Basic hiding | Marked zones plus blending; watched blending does not erase recognition |
| NPCs | Six simple ambient walkers; shopping/trading routines not migrated |
| Clothes/disguises and crowd blending | Deferred; preserved Canvas implementations remain available |
| Playable Chaser against AI Runner | Deferred in 3D; still available in Canvas |
| Keke | One parked procedural model; not drivable |
| Android | Experimental asset-preparation option; no APK or device test |

The default camera starts behind the actor and follows position; the user can orbit to other angles. CENTER VIEW / R returns behind the current facing direction. It is not an overhead Canvas tilt or CSS approximation. Terrain is flat: no jumps, slopes, ragdolls or full vehicle physics.

## Mobile choices

One hemispheric light, no real-time shadow maps, no postprocessing, small text textures, shared materials and merged static geometry. Low-resolution mode is the default; sharper mode is optional. Engine test (without text signs) measures 114 meshes and 7,868 vertices. These counts are not draw-call/FPS/device-performance results. FPS shown in the live UI is diagnostic only. A contemporary WebGL-capable browser/System WebView is required.

## Next acceptance gate

Actual graphical testing is mandatory before marking the on-foot milestone complete. Confirm initial orientation, forward/back/diagonal movement, orbit sensitivity, camera obstruction, shop entry/exit, chase completion and a 360px phone layout. Then migrate signatures individually and retest. Do not pursue a city, multiplayer, paid sponsors or driving before this gate.
