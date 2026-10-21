# CHASE AM! — character and Unity District direction

## Approved target

Stylized realistic Nigerian human characters: believable adult proportions, appealing facial structure, expressive eyes, tailored everyday clothing and grounded movement. The final direction is polished animated 3D. The old block-shaped characters are not final art. Avoid photoreal skin, dense hair simulation and expensive effects that affordable Android phones cannot sustain.

## Implemented in the 0.6 interim build

- Original procedural human rigs replace the box-bodied actors. About 1.8-metre adult scale, shaped shirt torsos, rounded heads/jaws, ears, nose, brows, eyes, hair, tapered trouser limbs, hands, shoes and soles.
- Six coordinated palettes vary skin, shirts, trims, trousers and hair. Crowd meshes have reduced sphere subdivisions. These are original generated geometry, not downloaded character assets or studio-owned characters.
- Shoulder/hip hinges now have elbow and knee children. Walking, faster running, knee flexion, bent elbows, torso lean/counter-rotation, small vertical motion and an idle breathing offset replace the single-piece limb swing. Two market traders gesture; four residents walk along the main street.
- Pausing freezes the articulated pose. Motion responds to actual displacement; a blocked character settles instead of running indefinitely in place. No foot-contact/IK solver or motion capture is claimed.
- All actor geometry shares a small material cache. Static environment meshes still merge by material and camera-blocking role. No real-time shadow maps, postprocessing, third-party model downloads or texture packs were added.

These remain **interim procedural characters**. They are not finished sculpted/skinned production models or a cinematic-quality result. Surface appeal, facial shape, visible articulation and animation still need graphical owner review. There is no facial-expression animation, lip sync, cloth deformation, finger rig, facial blend shapes or full-body skeletal skinning in this build.

## Final-character replacement plan

1. Author one original male and one original female stylized-realistic Nigerian character in a modelling/rigging workflow. Review front, side and behind-camera silhouettes with the owner before populating the district. Include varied faces, hair and everyday clothing without caricature.
2. Export skinned GLB assets with modest bone counts, baked animation clips and one shared material atlas per outfit. Initial targets: roughly 6–10k triangles for the controlled hero, cheaper crowd LODs, 1k texture maps with a lower-resolution option. These are targets to validate, not measured production assets.
3. Author idle, walk, run, stop, turning, hide, clothing-change and tagging clips. Match foot placement, stride and movement speed. Add facial expression only after locomotion is convincing.
4. Add the Babylon GLB loader in one tested migration; retain the present `createCharacter/animateCharacter` adapter interface so movement, collision, AI and match rules are not replaced.
5. Validate skin tones and lighting in the actual browser; measure FPS/memory on the owner's Galaxy A14 before replacing all NPCs. Add LOD/instance strategies based on those measurements. Do not promise a production art budget or device frame rate in advance.

## District expansion implemented

The district grows from 56 × 64 to 80 × 88 metres (7,040 square metres; about 1.96 times the original area). It remains a small flat fictional district, not a city or a reproduction of a real address.

- Six connected road segments form a main/cross street and an outer loop.
- Ten residential/tailor buildings plus two roadside kiosks; the retained fictional Sabi Mart has its accessible roofless interior and shelves.
- Two bounded compounds have open gates and accessible courtyards. Residential houses/kiosks remain solid facade buildings; they do not have enterable room interiors.
- Five market stalls retain awnings and produce. Added pitched metal-style roofs, plaster bases, side windows, shutters and frontage detail.
- Fictional phone-repair and food kiosks, bus-stop shelter/bench, junction and direction signs, drainage strips/crossings, water drums and stools.
- Eight power poles with insulators and sagging overhead cables; one parked keke remains at its rank. No driving or traffic is implied.
- Six reachable hiding-zone centres. Shop, market, courtyards and outer lanes supply alternative escape routes.
- Collision and navigation include new compound walls/gate geometry, poles, drums and tree trunks. The cached AI grid now derives dimensions from map bounds instead of stopping at the old district edge. Patrol waypoints include the outer loop and bus-stop approach.

Fictional identities remain configurable in `world-data.mjs`. Real sponsored buildings/vehicles still require authorization and clear advertising identification. No advertiser system or real logos were added.

## Acceptance gate

The updated source passes automated geometry/rule/input checks. Actual WebGL pixels and physical Android performance remain unverified. Inspect character proportions from behind, face geometry, roofs, signs, camera clearance, shop/compound access and both match outcomes. Refine observed defects before further map growth or vehicle work. A source geometry budget is not a device-performance claim.
