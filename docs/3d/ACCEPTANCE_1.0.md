# CHASE AM! — 1.0 owner acceptance · no game sign-in required

These boxes are deliberately unticked. No graphical, physical Android, heard-audio or real-browser-pair acceptance was completed in development. Start on mobile-low graphics; compare Lightweight classic with the CC0 human preview. Team 3v3 is experimental and may need a lower device budget.

## A. Phone-only standalone

Download `CHASE-AM-Team-Chase-1.0.html`, then try Android Files/Downloads → Open with Chrome. Some Android file viewers show text, block scripts/WebGL or offer no browser option. The file embeds the engine, human GLB, textures and solo/team game; there is no game account or CDN. If your file handler refuses it, use HTTP below instead of retrying private-preview authentication.

## B. Android over trusted Wi-Fi from Windows

1. Extract `CHASE-AM-Team-Chase-1.0-Play-Kit.zip` completely. Find the folder containing `Start-Phone-Test.cmd` and `serve-phone-test.py` beside `dist/`.
2. With Python 3 available, double-click `Start-Phone-Test.cmd`. Or run `py -3 serve-phone-test.py --lan` there.
3. Keep laptop awake, connect phone/laptop to the same trusted non-guest Wi-Fi and open the printed laptop IPv4 address ending `:4175/3d/` in phone Chrome. Never use 127.0.0.1 on a separate phone.
4. If Windows prompts, allow Python on your trusted Private network. Stop the test window after use. No router port forwarding, account or Node setup is needed for this prebuilt offline kit.
5. If unavailable, verify the active Wi-Fi IPv4 with `ipconfig`, check both devices use the same network and keep the server running. Guest Wi-Fi may isolate devices. Port busy: `py -3 serve-phone-test.py --lan --port 4176`, then use 4176 in the URL.

## C. Optional phone-only HTTP using existing Termux/Python

If you already have Termux and Python 3, the same kit can be served on the phone itself. Extract it into Downloads. In Termux:

```sh
termux-setup-storage
cd ~/storage/downloads/CHASE-AM-Team-Chase-1.0-Play-Kit
python serve-phone-test.py
```

Allow the requested Android storage access. Use the actual extracted folder containing the script if your Files app created an extra folder level. Keep Termux running and open **http://127.0.0.1:4175/3d/** in Chrome on that same phone. Ctrl+C stops it. Here localhost refers to the phone because the server also runs there. No LAN flag or login is needed. This procedure is prepared, not physically tested on the owner's Android. It assumes a working Python/Termux installation and is not a reason to reinstall apps or bypass storage restrictions.

Official storage command/download-directory reference: https://github.com/termux/termux-tools/blob/master/doc/termux.1.md.in . Android permissions/background-process restrictions can differ. If storage access or app switching stops the server, use the laptop route.

## D. Offline game acceptance

- [ ] Explore First opens the 3D district; human rig status appears or a useful fallback message is shown. Face/hair/hands/shoes/clothing render without missing textures, T-pose or stretched limbs. No final art approval is implied.
- [ ] Joystick + SPRINT + scene drag work with separate fingers. WASD/arrows, Shift, Q/E, R/CENTER VIEW work on laptop. Releasing/cancelling/rotating loses held input cleanly.
- [ ] Camera remains behind current facing, rotates freely and respects walls. Running/sprinting/turning/stopping feel natural; inspect foot contact/sliding and reduced-motion mode.
- [ ] Player/AI respect buildings, shop doorway, market stalls and both parked keke. Keke are not drivable and have no enter/exit interaction yet.
- [ ] Sound activates after ENTER THE STREET, has usable volume/mute/music choices, footsteps and danger cues. Pause/backgrounding stops it. There are no recorded Nigerian voices promised.
- [ ] Complete Safe Solo capture/replay and a survival attempt. Use purple clothing points: 1.6s change, moving cancels, clothing changes but skin/hair do not; witnessed changes stay recognized. Blend unseen near two civilians; close contact still exposes you.
- [ ] Safe Zones show nearby/entry/countdown/expiry; stamina recovers and capture is blocked only during protection/grace. Check 18s stay / 24s reserve / two visits / 40s cooldown and must leave after expiry. Match timer continues. Passing through consumes a visit; exit grace is separately bounded at 1.25s/visit.
- [ ] Two Chasers Lab still works, either foe tags and hidden movement is not tracked through walls.
- [ ] TEAM CHASE 2v2: one AI ally and two AI Chasers appear, blue diamonds/red stripes identify starting teams, scores reflect individual tags. Human capture switches to watching a surviving teammate, not premature solo defeat. All-out means Chasers win; at least one survivor at zero means Runners win.
- [ ] Replay, return to Classic, then try 3v3. No duplicate agents accumulate. Pause freezes everybody/time. Check whether AI teammates escape intelligently, opponents search fairly and exits remain usable.
- [ ] Enable optional one-rescue lab. A detained ally has 20s; follow the approximate friendly direction, stand within 1.5m, hold F/RESCUE for 3s away from nearby visible Chasers. Movement/release/target change cancels. One success only; Safe Zone budgets do not refill. All tagged ends immediately. Captured human cannot move/change outfit.
- [ ] Buttons, scores, rescue progress and timer remain readable/reachable in portrait and landscape. Record FPS after one minute and three rounds in Safe Solo, 2v2 and 3v3. Note heat, stutter or crashes. Source vertex counts are not device performance results.

## E. Two real browser clients — separate connected kit

This is not the phone Wi-Fi kit. Extract `CHASE-AM-Connected-1v1-1.0-Test-Kit.zip` on the laptop with Node.js 24 available. Run `Start-Connected-Test.cmd`, open http://127.0.0.1:2567/network/ in two browser tabs and follow `CONNECTED-TEST.md`. Create one private Runner room, paste the complete invitation into a Chaser tab, both READY, then test remote movement, walls/occlusion, shared timer/capture, disconnect/reconnect and new-room replay.

It is localhost-only, Classic 1v1 with no Safe Zones/disguise/crowd/rescue/audio. There is no public internet service or LAN phone connection. Two SDK sockets + real NullEngine actors passed automated tests; two browser clients, Windows launch and actual texture/shader/network rendering still need this acceptance.

## Report back

Device model (especially the available Samsung A14-class phone), Android/Chrome/Windows/Node versions, orientation, graphics/model setting, mode/difficulty, FPS after 1 minute/3 rounds, reproduction steps and pass/fail for each relevant item. Capture a short recording for camera/art defects if possible; never send passwords/authentication codes. Also report whether chasing is enjoyable and whether all sampled routes feel unfairly difficult. Current scripted policies lost all measured team samples; competitive balance is not accepted.
