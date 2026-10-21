# Optional asset authoring

Runtime builds use committed GLBs and need no asset downloads.

Download the exact rigged file in the asset receipt into a separate directory as `man-rigged.glb`; retain the publisher `LICENSE.txt` and `manifest.json`. Verify its SHA-256 against `ASSET_RECEIPT.json`.

With meshoptimizer 1.0.1 available to the Node module resolver, run `node scripts/visual-character/simplify.mjs /absolute/source-directory`, then `python scripts/visual-character/repack.py /absolute/source-directory` (NumPy/Pillow required). Inspect the resulting character graphically and rerun the cinema-character tests. Source GLB interleaved attribute strides must be respected. Hero reduction preserves UV/normal seams; crowd allows seam simplification at lower resolution. Do not silently replace an owner-approved character with regenerated output.
