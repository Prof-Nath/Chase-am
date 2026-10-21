# CHASE AM! — connected 1v1 candidate

Status: browser adapter implemented; **two graphical browser clients have not been tested**. Three tests connect two independent SDK sockets to the same local server and drive actual Babylon NullEngine actors through that exact adapter. Do not relabel these as real browser/device tests. Read `docs/3d/TEAM_CHASE_1.0.md` for offline teams and limits.

## Owner two-tab test (no preview sign-in)

Use the prebuilt Connected Test Kit, with Node.js 24 available. Extract completely, run `Start-Connected-Test.cmd` on Windows, or `node network-lab/serve-game.ts`. Open **http://127.0.0.1:2567/network/** twice on the same laptop. The server is loopback only; that address does not connect a separate phone. Stop with Ctrl+C. If port 2567 is busy, stop the old test window first.

1. First tab: Runner → CREATE PRIVATE ROOM. Copy the entire displayed invitation code.
2. Second tab: Chaser → paste invitation → JOIN ROOM. A wrong code/opposite-role conflict should fail clearly.
3. Both press READY. Shared timer starts. Click the street after typing, then WASD/arrows, Shift sprint, Q/E or drag camera. Movement should appear in the other tab when visible.
4. Runner remains idle while Chaser approaches: server tags at <0.8m with clear LOS, both display CHASER WINS. For a survival test, avoid capture until zero; this full graphical outcome remains unverified.
5. Test walls and corners. An occluded opponent disappears rather than receiving hidden live positions. No overhead wall-revealing markers. Only server-approved visible actor data is rendered.
6. Briefly disconnect/reconnect one tab and inspect connection status. Server holds a dropped seat for ten seconds; the room timer continues. Use RECONNECT HELD SEAT if automatic retries end. Intentional LEAVE during play forfeits immediately. Mobile background/driver loss does not pause the peer's authoritative round.
7. Leave both and create a new room for replay; in-room round restart is not implemented.

The invitation combines a random room ID and 128-bit invite secret. Keep it private; there is no login, account lookup or public room listing. This prototype is not audited production anti-cheat/security. Do not forward the port, add paid hosting or treat the private static Site as a game server. The browser entry refuses non-local hosts and file:// use with local-server instructions.

## Current scope

Classic 1v1 only. Both humans select Runner/Chaser. Server owns collision movement, stamina, captures, shared timer and forfeit. 20Hz intents carry normalized direction/sprint/sequence, never client coordinates; stale controls expire after 250ms and invalid/replayed/rate-excess input is rejected. Recipient-filtered snapshots contain only self/teammates/LOS-range opponents, plus public member statuses. Heading/gait/outfit fields are serialized for the renderer; player model/outfit selection and live disguise actions are not synchronized yet. Runner uses the retained optional human rig; Chaser remains procedural.

The client interpolates authoritative actor positions and hides stale opponents on loss/drop. It has no prediction/rollback/lag compensation. The 10-second reconnection token stays in memory (no cross-reload token persistence); a page reload requires creating/joining anew. Reconnect tests cover explicit held-seat recovery, not every automatic retry or browser network switch. All active participants are required for READY; this entry rejects 2v2/3v3 rather than enabling unverified network teams.

Safe Zones, crowds, camouflage/disguises, rescue and audio are deliberately off in this first connection lab. The offline game retains them. Internet/phone/Wi-Fi sessions, region hosting, moderation, private friend authentication and real latency/device performance are not validated.

## Source and tests

```sh
npm ci
npm --prefix network-lab ci --ignore-scripts
npm run build
npm run test:connected
npm run network:serve
```

The prebuilt kit already includes required room dependencies and compiled browser assets, so only Node 24 is needed there. It was tested on Linux x64; actual Windows launch remains owner acceptance. Original foundation: `npm --prefix network-lab test` (four tests, 2/4/6 SDK seats). Combined validation: `node --test network-lab/room.test.ts network-lab/connected.test.ts`. No full TypeScript typecheck is claimed; Node's built-in type stripping runs the erasable `.ts` source.

## Roadmap and costs

Validate two real browsers first, then server-authoritative Safe Zones/disguise/witnessing, prediction/reconciliation, disconnect fairness and one-match replay. Only then expose role-balanced 2v2/3v3 with a six-human maximum. Keep the offline game independent and always playable.

Local testing has no hosting bill. A production Node/WebSocket service needs an approved host/region, TLS/WSS, availability, room lifecycle, concurrency and bandwidth measurements, logging/privacy and abuse controls. Do not quote a monthly cost from unmeasured prototypes or activate a plan. Static Sites/Cloudflare Workers hosting here is not a drop-in Node/Colyseus server. Nearby Wi-Fi/hotspot needs an explicitly LAN-enabled host/native plan; this launcher intentionally has none. Wi-Fi Direct and Bluetooth remain native feasibility research, not browser room features.

Official references consulted: https://docs.colyseus.io/sdk (create/joinById private invitation flow), https://docs.colyseus.io/room/reconnection (held seats, drop/reconnect/leave), pinned installed Colyseus core 0.18.19 / SDK 0.18.5 source. Previous architecture and cost discussion remains in `docs/3d/MULTIPLAYER_0.9.md`.
