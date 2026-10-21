# CC0 human evaluation — CHASE AM! 0.9.1

Original author: Quaternius. Exact bundled base/animation licences and ASSET_RECEIPT.json preserve provenance, source URLs, download date and hashes. Both official creator pages explicitly permit commercial use under CC0. No paid pack or login was used. The full downloaded ZIPs were inspected; only the source files needed to reproduce this derivative are committed here. Their source archive hashes are in the receipt. The input UAL GLB retains the creator's other clips for reproducibility; the shipped character selects only five non-combat clips.

`chase-runner.glb` is the runtime asset: skinned adult male base, 65 bones including fingers, eyebrows/eyes, buzzed hair, five selected clips, 512px skin / 256px hair / 128px eye textures. Normal/roughness maps and unused UV/colour channels are omitted. Fitted shirt, trousers, trainers and collar surfaces are derived from the existing skinned topology with original materials; the back diamond is original geometry. This is a sports-outfit prototype, not finished tailored clothing. The athletic superhero proportions, facial expression, hair styling and clothing need owner art acceptance; this is not a final Nigerian character roster or animated-film-quality claim.

Animations preserve the target bind lengths, apply local bind-quaternion offsets, retain pelvis motion, remove root travel and include small baked floor corrections. The runtime samples the authored keyframes, smooths pose changes, chooses idle/walk/jog/sprint from actual displacement and performs a small sole-only floor correction during transitions. This is skeletal deformation, not rigid procedural limbs. It is not foot IK, facial animation, root-motion collision, motion capture validation or proof of natural-looking feet on a physical phone. Clothing colours/badge visibility follow existing disguise state; rules are unchanged.

Normal game build: `npm ci && npm run build` uses the committed GLB; no modelling tools, account, CDN or Python imaging dependency is required. Optional asset regeneration (Python 3 + Pillow, Node 24):

```sh
python3 scripts/prepare-rigged-character.py
node scripts/ground-rigged-character.mjs
python3 scripts/prepare-rigged-character.py
```

Update the asset receipt hashes after intentional source/derivative changes. The matching Babylon core/loader are pinned at 9.31.0. Babylon is Apache-2.0; licences are copied into the built distribution. The GLB bytes are bundled into hosted/standalone JavaScript, including PNGs. There is no external model URL at runtime.

Only one hero uses this model. Six NPCs and AI opponents retain the cheap procedural art. The menu offers Lightweight classic; unsupported bone GPU capabilities or loading failure retain the original avatar. Scene vertex counts include a disabled procedural fallback in memory. Evaluate silhouette, face, shoes, transitions, texture decode, draw calls and physical FPS before replacing any crowd models.
