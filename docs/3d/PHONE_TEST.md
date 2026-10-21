# CHASE AM! — Android playtest without preview authentication

This is a browser playtest, not an APK. Graphical and physical Android acceptance remain pending. The standalone build contains Babylon locally and does not need a CDN, sign-in or paid service.

## Easiest phone-only attempt

Download `CHASE-AM-3D-Prototype.html`. In Android Files/Downloads, open it with Chrome or another WebGL-capable browser, then choose **EXPLORE FIRST → ENTER THE STREET**. Some Android file viewers cannot execute HTML/WebGL. If you see text, a blank viewer or no browser option, use the Wi-Fi kit below. Do not spend time signing into the private preview to use the local kit.

## Reliable HTTP delivery from a Windows laptop

1. Extract **CHASE-AM-Phone-Test-Kit.zip** completely. Do not run files inside the ZIP.
2. Connect your laptop and phone to the same trusted Wi-Fi. Keep the laptop awake.
3. Double-click **Start-Phone-Test.cmd**. It uses the laptop's installed Python 3; no Node setup is needed in this kit. Or run `py -3 serve-phone-test.py --lan` from the extracted folder.
4. Open the displayed `http://192.168…:4175/3d/` or `http://10.…:4175/3d/` address in phone Chrome. Use the **laptop's Wi-Fi IPv4 address**, never `127.0.0.1` on the phone. If several addresses appear, `ipconfig` identifies the Wi-Fi adapter's IPv4 address.
5. If Windows asks, allow Python on your trusted **Private** network. The server shares only the bundled game folder while running; stop it with Ctrl+C or close its window after testing. Do not forward this port to the internet.
6. Start with **EXPLORE FIRST** and **Mobile · low resolution**. Rotate the phone to landscape if that feels more comfortable. Then test **SOLO RUNNER**.

If the laptop link works but the phone cannot connect: check both devices are on the same non-guest Wi-Fi, the server is running, and the address is the active Wi-Fi IPv4. Guest networks may block communication. No router changes are required. If port 4175 is busy, run `py -3 serve-phone-test.py --lan --port 4176` and use that printed address.

Canvas fallback on the same server: replace `/3d/` with `/legacy/0.3/`. The hosted private preview audience is unchanged.

## Acceptance checklist — do not tick until actually observed

- [ ] A volumetric character, streets, houses, shop and market render without startup errors.
- [ ] Camera starts behind the player; left joystick walks freely; right-side drag rotates view; CENTER VIEW returns behind current facing.
- [ ] Hold SPRINT while moving and looking with separate fingers; release/cancel controls; rotate the phone mid-drag without stuck movement.
- [ ] Try all building walls, market obstacles and both directions through the shop door. Camera stays outside walls.
- [ ] In Solo Runner, complete one capture and replay, then one two-minute survival attempt. Pause/resume, switch apps and return.
- [ ] Break line of sight around a building, then use BLEND in marked cover. Check the chaser searches instead of following hidden coordinates.
- [ ] Inspect pedestrians and parked keke. There should be no vehicle-driving claim or prompt.
- [ ] Read every button in portrait and landscape; record FPS after one minute and after several rounds. Compare low/sharper modes if practical.

Record phone model, Android/Chrome versions, orientation, settings, approximate FPS, steps to reproduce, and pass/fail for each item. Report the exact on-screen error if startup fails. Share a screenshot or recording if useful; no password, authentication code or personal account detail is needed.

## Current verified boundary

Automated engine/rule/input tests and HTTP delivery checks are separate from visual gameplay. Serving files successfully does not prove GPU rendering or real multitouch. APK work stays deferred until this acceptance gate passes. Preserve `docs/3d/KEKE_ROADMAP.md` and the signature-feature migration plan.
