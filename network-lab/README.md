Latest: see `CONNECTED_1.0.md` for the separate 1v1 browser adapter candidate. This document retains the original 0.9 isolated transport-lab history and its four tests.

# CHASE AM! isolated Colyseus room lab

This is a local transport proof, NOT internet multiplayer integrated into the game. Read `../docs/3d/MULTIPLAYER_0.9.md` for exact implemented/untested boundaries. Node 24.19.0 runs the TypeScript files using built-in type stripping; no tsc typecheck is claimed.

```sh
cd network-lab
npm ci --ignore-scripts
npm test
```

Tests create loopback-only ephemeral listeners and close them. No public start command, cloud deployment or paid service is configured. The playable standalone does not import this package, so offline solo remains independent of it. Locked dependencies and their licences are included in the full release backup. With the bundled Linux-x64 dependency archive extracted at the repository root, tests can run without npm ci/network on the matching Node runtime.

Four tests use simultaneous real local SDK socket clients (2/4/6), private invitation/roles/timers, authoritative bounded movement/replay rejection, opponent position filtering, scoped/rate-limited quick messages and held-seat reconnection. No real graphical client, physical Android phone, internet latency, complete network chase, live disguise synchronization or production security audit was tested. Capture/Safe Zone room code is a starting adapter; its full network gameplay is not verified. All live player-role/identity privacy gaps must be resolved before disguises are enabled.

Current package pins: core 0.18.19, ws-transport 0.18.4, SDK 0.18.5. Do not use old `colyseus.js`/pre-0.18 API examples. Avoid force-pushing history, exposing room secrets or activating public/paid hosting without authorization.
