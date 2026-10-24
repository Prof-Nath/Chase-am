# CHASE AM! — focused owner-acceptance repair checkpoint

**Base:** Beta 4.1 source bundle / `work/android-favicon-startup-fix-20261021`  
**Branch:** `work/final-owner-acceptance-20261022`

## Implemented in this checkpoint
- Added independent touch accelerator and reverse controls; joystick remains steering, with a separate brake. Pointer cancellation and input reset clear these controls.
- Added a cockpit view and a toggle back to third-person; the third-person camera follows keke heading.
- Added a procedural lowered/forward driver pose to keep the character visible while driving, plus translucent canopy/windscreen. This is not finished motion-captured seated animation.
- Extended the north feeder into a long east-west expressway, lane markings, barriers, signs, additional legal keke spawn points and collectible coins.
- Added offline solo expressway rival AI; Runner rival pursues/brakes to avoid ramming, Chaser rival tries to evade. At the north exit, rival hands off to the existing on-foot chase.
- Added live speed/coin/rival-distance HUD. Existing on-foot modes and Android startup diagnostics are preserved.

## Verification and limitations
Local focused state tests passed 8/8 before remote mirroring: vehicle enter/drive/steer/brake/exit, road/collision bounds, legal expressway spawn points, rival activation/exit handoff, coin collection once, and UI/source checks. JavaScript syntax checks passed for changed local modules.
The full existing test command could not finish: npm install failed because registry DNS returned `EAI_AGAIN`; Babylon.js and esbuild were therefore missing. The Android SDK/tools (`sdkmanager`, `adb`, `android.jar`) are absent. No new APK was built. The old Beta 4.1 APK does not contain these repairs.
No graphical browser/GPU or physical Android device was available, so seated pose, cockpit clipping, mobile ergonomics, performance and Galaxy A14 gameplay are not visually accepted. Online multiplayer is not tested; no production signing/AAB or Play submission is claimed.

## Owner test after a new APK is built
1. Start Safe Zone or Classic Solo and walk to a keke; enter.
2. Steer with the left joystick; hold GAS, use REVERSE and BRAKE; test third-person/cockpit switch.
3. Drive to the north feeder, collect coins and verify the rival keke appears.
4. Exit onto the district road, continue on foot in the same match, then enter another keke.
5. Complete/restart a round; repeat offline, background/foreground, portrait/landscape on the Samsung Galaxy A14.
