# CHASE AM! — third-person 3D prototype 0.1

Experimental branch of the existing THE BLUES game. **Graphical gameplay is not yet independently verified.** Babylon.js provides actual perspective 3D meshes; this is not a tilted Canvas view.

From project root:

```sh
npm ci
npm run test:all
npm run build
```

Open `dist/CHASE-AM-3D-Prototype.html` in a WebGL-capable browser, or serve the project/dist folder and visit `/3d/`. For local HTTP testing, run `python3 -m http.server 4173 --directory dist` (Windows: replace `python3` with `py`) and open `http://127.0.0.1:4173/3d/`. All runtime dependencies are bundled locally. Node/npm and internet are needed for a fresh dependency installation; the prebuilt standalone needs no CDN or sign-in. Local HTML opening on Android depends on its browser/file manager.

Choose **EXPLORE FIRST**. Left joystick/WASD moves relative to the camera; drag the scene/Q/E rotates; R/CENTER VIEW returns behind the facing direction; hold Sprint/Shift. Then try Solo Runner against the AI chaser. BLEND/Space helps only at marked cover after losing sight. Esc pauses.

Clothing changes and playable Chaser are not yet migrated to 3D. Six ambient pedestrians have simple walking behavior. A parked keke is visible in the source scene but cannot be driven. See `docs/3d/` for test evidence, preservation and migration gates.
