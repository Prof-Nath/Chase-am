# CHASE AM! — recovery and Unity District candidate

THE BLUES · October 20, 2026

## Source preservation

Recovered hosted source at `16e277a685be25989b730a62edaf7447ba056e40`, including `e36e48cd1115dd067f7d7e7b8fd5208c1b8a9a36` and `e6b3180227b11c4c6612c51adcbfbe68ea1d3c13`. All 18 original commits have complete parent objects and passed `git fsck`. An independent clone of the recovery bundle restored the exact latest source.

Development continues on `work/recovery-gameplay-20261020`. Read the release receipt in the source archive for the final SHA. The first repair is `65cfa67`; the integrated district/music/driving/replay change is `fe931c1`. The original hosted main remains available locally; no history was force-pushed.

The archived Android source kit supplied actual refs for 11 historical work branches and 12 checkpoint tags. They were fetched without overwriting current work. Its earlier main is retained as `recovered/archive-main`. Original visual-sprint and later-repair branch names were not recoverable as refs; their commits remain in the recovered ancestry. No claim is made that every branch from every earlier session was recovered.

**GitHub is not synchronized.** Its verified private `main` remains `2d08228099f1956dcb1045ccee4010fd60962ce4`, containing a README. The account has push permission. Individual content blobs uploaded after checking privacy; automatic approval review subsequently rejected creation of the complete source tree as an insufficiently authorized export of private source/assets/metadata. No recovery branch or remote candidate SHA exists. No alternate GitHub transport was used after that rejection. The complete downloadable source/history archive is the durable fallback required by the master brief.

## Results against the master brief

| Area | Actual result | Acceptance still required |
| --- | --- | --- |
| Recovery | Complete 18-commit hosted ancestry, source and assets restored; historical refs recovered from the Android archive; independent bundle clone verified | Explicit GitHub export approval; original visual/later-repair refs not found |
| Human character / showcase | Reproduced `Unable to load from binary data: Bone is not a constructor` in a real bundled import. Shared build resolution now points at Babylon's concrete Bone module. A minified production-style regression imports both skins, materials and independent crowd skeletons | GPU pixels, final human-art approval, Nigerian faces/outfits, diverse characters, authored idle/turn/interaction animation. This repair reveals the existing clothed asset; it is not a newly commissioned art transformation |
| District | Bounds expanded from 80×88 m to 104×112 m; outer ring and connections; three new two-door interiors with collidable walls/benches; existing market, shop, POS, compounds and street details retained | Final visual polish and physical phone traversal/performance. No streaming claim: this remains a bounded, merged-static district |
| Safe Rest | World + beacons, map, legal street-route distance/direction, active-zone filtering, arrival/countdown/recovery labels; existing finite limits and Chaser behaviour retained | Real-phone readability, entrance/expiry clarity and fairness |
| Keke | Isolated Runner/Chaser practice mode supports approach, enter, throttle/reverse, steering, brake, static/vehicle collision, stop-before-exit and safe exit search; actual main-script test moves a rendered keke model | Driving in chase matches, AI interception, multiplayer authority and vehicle pursuit balance; seated driver animation. Normal matches retain parked vehicles |
| Music | Original Unity Run: 16-bar A-minor exploration (94 BPM, 40.85s) and chase (126 BPM, 30.48s) arrangements; melody, chords, syncopated plucks, bass and percussion; offline WAV data, loop playback and danger crossfades; mute/pause/replay controls | Listening in the real browser and on A14; transition/mix preference. PCM/hash/energy checks and mock-context lifetime tests are not auditory acceptance |
| Replay | Four optional rotating solo starting streets, rotating two-stop contracts and last-12 local personal records. Existing offline teams/rescue/disguises preserved; complete simulated team rounds still terminate | Human enjoyment/fairness, distinct team abilities and broader contract variety. No new balance guarantee |
| Connected multiplayer | Existing separate Colyseus foundation preserved; 3 connected-client tests and 4 room/server tests pass, using real sockets and headless Babylon | Two graphical 1v1 clients; hosted multiplayer; connected 2v2/3v3; physical-phone networking. Offline AI teams are not online multiplayer |
| Android | Package/build details and integrity are recorded separately in `ANDROID-VALIDATION.json` in the deliverables | Physical installation, cold offline startup, WebGL/textures, touch/audio, thermal/FPS, memory, background/Back, complete rounds and owner acceptance |
| Publication | Candidate uses the existing owner-private CHASE AM! Site; prior revisions and unrelated platforms retained | No public distribution or Google Play publication is authorized or claimed |

## Verification

97 3D tests pass, including actual-main-script lifecycle/touch/driving, scene/camera, model/skeleton/animation, street connectivity/collisions, Safe Rest, contracts/records and team rounds. The production-bundle character regression passes separately. The separate connected lab passes 3 tests; its room/server suite passes 4. Existing Canvas/package/Android-source checks passed as part of `npm run test:all`.

Build: `npm run setup`, `npm run build`. Android: after tests, run `npm run android:prepare:3d`, then the Gradle debug build. The older Android-source test deliberately prepares the Canvas asset; always run the 3D prepare step immediately before building the 3D APK. Verify `assets/index.html` against `dist/CHASE-AM-3D-Prototype.html` after compilation.

No supported graphical-browser control skill was available, so no improvised browser automation was used. NullEngine does not verify GPU output. No physical device, real-user fun study or Play Console check was performed. Low/Medium/High targets are not measured phone results.

## Release blockers

1. Complete GitHub source-tree export to the verified private repository after explicit approval; retrieve and compare its remote tree.
2. Owner visual review of the now-loadable character; the full premium human-art brief remains open.
3. Physical Samsung A14 installation/offline/rendering/audio/touch/performance acceptance.
4. Two actual graphical connected 1v1 clients and clear scope for online teams.
5. Integrated, balanced vehicle chases; current implementation is driving practice only.
6. Human playtests of the expanded district, teammate usefulness, music and replay appeal.
7. Final icon, approved release signing identity, store identity, privacy/data-safety and Google Play requirements before any public release. These are preparation items; no listing, paid hosting, advertisements or billing were enabled.

See `OWNER-GUIDE.md` for exact acceptance steps. Prior milestone handoffs elsewhere in the source describe older builds and must not override this report or the current release receipt.
