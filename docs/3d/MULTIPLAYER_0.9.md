# CHASE AM! — team, internet and nearby multiplayer foundation

Research/check date: 18 October 2026. No public server, paid hosting, cloud account, multiplayer launch or mobile network acceptance is claimed. Offline Solo remains permanent. Babylon is retained; no competing game engine was added.

## Human count and team rules

Six is the maximum for the planned first online release, never a minimum.

| Format | Humans | Runners | Chasers | Current evidence |
| --- | ---: | ---: | ---: | --- |
| Offline Solo | 1 | 1 | 1 AI | Existing playable Classic/Safe modes; simulated outcomes, graphical acceptance pending |
| Offline Stage A | 1 | 1 | 2 AI | Selectable 0.9 Two Chasers Lab; independent search rules and two-avatar/main-script checks |
| 1v1 internet | 2 | 1 | 1 | Local Node SDK room transport tests only; no graphical online game |
| 2v2 internet | 4 | 2 | 2 | Capacity/role/shared-clock transport tests and pure team contracts; no playable 2v2 AI/browser mode |
| 3v3 internet | 6 | 3 | 3 | Same limited evidence; no playable 3v3 AI/browser mode |

Rooms are configured for a chosen format and start only after exactly its balanced slots are filled and ready. A two-person room does not wait for six. Future friends-only fill-with-AI must be explicit and count humans separately. Mid-round role switching and silent unbalanced teams are prohibited. Late replacement is not implemented in the lab.

**Survival (playable offline objective):** each tagged Runner is out for that round. Chasers win when every Runner is captured/forfeited. If time reaches zero with at least one surviving Runner, the Runner team wins. No automatic respawn, kill count, extra timer or endless round. Rescues are disabled by default.

**Escape mission (contract only):** proposed mission requires two public objectives before an enabled exit; the server validates interactions, duration and gate eligibility. At least one legal Runner escape wins for the team. If no Runner escapes before the fixed timer expires, Chasers win; all captured/forfeited also loses. Objective/gate implementation is not in 0.9. The tested `teamOutcome` function consumes already-validated status; clients must never assign themselves `escaped`.

**Hybrid (contract only):** a legal escape or a surviving Runner at timeout wins. Captures/rescues cannot reset objectives or the fixed match deadline. An all-Chaser forfeit gives remaining Runners victory; if all Runners are already caught/forfeited, Chasers win. A resolved result is terminal.

**Optional rescue experiment, not gameplay:** at most one shared rescue per Runner team. An active teammate must hold three seconds within 1.5 metres, have line of sight and no Chaser within three metres. Time must remain. Eligibility has pure-function tests; token consumption, interrupted holds, state replication, restored 35% stamina and brief post-rescue protection still need implementation/test. No rescue is available in the playable 0.9 modes or room lab.

Team identities are configurable in `team-rules.mjs`: blue-associated Runner diamond and red-associated Chaser twin stripes. Symbols appear on clothing, never permanent enemy overhead markers. Civilian disguises hide Runner badges. Future friendly indicators/status may be discreet, with clear elimination/escape state. Opponents must not receive a disguised player's exact identity/position through a wall.

## Colyseus evaluation and isolated proof

Official current documentation is 0.18: https://docs.colyseus.io/getting-started and https://docs.colyseus.io/room. Installed exact versions were verified from registry/package metadata and locked in `network-lab/package-lock.json`: `@colyseus/core` 0.18.19, WebSocket transport 0.18.4, SDK 0.18.5. All share the 0.18 family. Node 24.19.0 executes the lab's erasable TypeScript directly; no full `tsc` typecheck is claimed. The separate package does not change game runtime dependencies.

The `network-lab/` proof uses actual Colyseus rooms and local SDK socket clients, bound only to loopback on an ephemeral port during tests and closed afterwards. Four tests cover 2/4/6 simultaneous connections, 10-hex-character room codes, a separate random 128-bit invite, private visibility, format/role limits, ready state and shared timer, server movement limits/monotonic input, per-recipient hidden-position filtering, enum quick-message team scoping/rate limit, and token reconnection to a ten-second held seat. Movement expires if no fresh input arrives for 250 ms; invalid/non-finite/oversized vectors and replayed sequence IDs are rejected. Network timestamps/positions are not client authority. There is no database, payment integration, public port or browser-game connection.

The lab also contains basic authoritative capture/Safe Zone code, but the socket tests do not verify complete network chase rounds, disguise synchronization, latency/balance, browser interpolation or native phone behavior. Do not claim these are working multiplayer features. Runtime JS tests are not a production anti-cheat/security audit. A previous test-harness cleanup hang (calling leave twice) was fixed; wrong invitations now use explicit authentication errors, and final test commands exit successfully.

### Recommended integration architecture — not implemented in the game

1. Separate persistent Node/TypeScript room process from static Babylon hosting. The current private static Site cannot execute a persistent Colyseus Node process. No new hosting is enabled by this source preparation.
2. Server owns fixed-step movement/collisions, stamina, clothing changes, recognition/LOS, Safe Zone budget/cooldown, interactions, capture and one monotonic match deadline. Reuse shared rendering-independent rules; never run browser-authoritative capture or trust uploaded actor positions/status. Inputs contain normalized direction, sprint/interaction intent and sequence number.
3. Begin with a 20 Hz authoritative simulation/snapshot candidate and client rendering interpolation at browser refresh rate; use a small 100–150 ms initial buffer, acknowledging this adds latency. Test input prediction/reconciliation, bounded history and mobile jitter before selecting rates. Never rewind capture into already protected Safe Zone time without a precisely specified fair rule.
4. Snapshots are recipient-filtered. Own/friendly data can support discreet team indicators; enemies receive only observable entities and age-limited coarse reports. Never put all hidden coordinates in a global schema and merely hide their meshes. Colyseus State Views are another option after a tested schema migration.
5. **Blocking privacy gap before disguises:** the lab knows fixed player roles and sends visible actor session IDs. It has no live disguises. Production civilian/crowd presentation must avoid linking anonymous visible bodies/outfit-change events to roster roles until recognized. Hidden clothing changes and Safe Zone occupancy must not leak through shared state. Keep outfit descriptions separate from live position reports; test this per opponent.
6. Create/join UI selects 1v1/2v2/3v3 and fills its actual slots. Invite URLs should carry room/key in a fragment for the game to consume, not a logged query string. Codes alone are not secure authorization. The lab has no deployable invitation-link UI. Add expiry, creation/join quotas, origin checks, TLS/WSS, abuse controls and account/privacy decisions before remote use.
7. Reconnection: hold a seat for ten seconds initially; disconnected actors stop receiving input and remain capturable, with the server clock continuing. Expiry/consented mid-round leave forfeits the slot. Reconnect tokens are secrets; never log or place them in public pages. Document team forfeit rules and test app switches/network changes. The local SDK token test is not an Android reconnection pass.
8. Preset communication only initially: “I SEE AM!”, “CHECK THE MARKET!”, “SAFE ZONE NEARBY!”, “NEED HELP!”. Team-only, cooldown-limited, no arbitrary text in the current lab. Directional pings must name public districts or a sender's valid observed point, expire, and avoid revealing hidden enemies. Map pings, teammate HUD and voice chat are not implemented. Voice needs separate privacy/moderation/consent design and must not delay the chase.
9. Region/latency: measure from Nigerian mobile networks and friends' actual locations, compare available regions, then select. Do not claim a Lagos region or a guaranteed ping without provider availability/tests. Add 50/100/200+ ms latency, jitter, packet interruption, background throttling and six-device tests. Different cities/countries still need internet or a reachable private network.
10. Scale only after per-room CPU, memory, bandwidth and maximum socket load are profiled. Add processes/load balancing and shared presence/driver when necessary; do not introduce Redis or a multi-region cluster for an unmeasured six-player prototype.

Relevant primary docs: room lifecycle/capacity https://docs.colyseus.io/room ; private visibility https://docs.colyseus.io/matchmaker/visibility ; custom codes https://docs.colyseus.io/recipes/custom-room-id ; reconnect https://docs.colyseus.io/room/reconnection ; state filtering https://docs.colyseus.io/state/view ; deployment https://docs.colyseus.io/deployment ; scaling https://docs.colyseus.io/scalability . Validate API details against installed versions before further implementation.

## Cost and operations

No compute plan, paid API, hosting subscription or public server was activated. The lab runs locally with installed open-source dependencies. Self-hosting software does not make compute/traffic/operations free. Colyseus Cloud's documented billing provisions monthly subscription compute up front; plan/region and current prices must be reviewed with the owner before activation: https://docs.colyseus.io/cloud/pricing-billing and its linked pricing simulator. No dollar/naira quote is invented here.

Budget CPU/RAM per concurrent room, client sockets, outgoing traffic, TLS/proxy, monitoring/log retention, DDoS/abuse limits, optional presence/database, storage and maintenance. A hypothetical **400-byte full snapshot × 20 snapshots/sec × 6 recipients = 48,000 bytes/sec, roughly 173 MB per room-hour outgoing**, before protocol overhead/input/other traffic; this is an illustrative assumption, not measured lab traffic or a provider bill. Delta filtering may lower it. Daily costs depend on concurrent rooms and uptime, not merely a maximum of six people. Measure first and obtain authorization for any spend.

## Nearby play feasibility

| Approach | Browser feasibility | Native work / current status |
| --- | --- | --- |
| Shared Wi-Fi / phone hotspot | Browsers can connect to a reachable local game server; game assets may also be served locally | Needs a laptop/server or a native phone host. AP isolation, firewall, HTTPS/mixed content, discovery and hotspot routing require actual tests. The existing Python Play Kit serves the solo game only; it is NOT a multiplayer server. |
| Wi-Fi Direct | Ordinary browser code cannot directly orchestrate Android Wi-Fi P2P discovery/groups | Android Wi-Fi P2P APIs, permissions, lifecycle, sockets and a native bridge/host are needed; no implementation. |
| Bluetooth | Web Bluetooth primarily provides BLE GATT-client communication with peripherals; it is not a general six-phone real-time networking stack | Native Bluetooth Classic/RFCOMM or a deliberately engineered BLE architecture would need roles, permissions, discovery, bandwidth/latency and six-device tests. Research only. Do not confuse Bluetooth game controllers with player networking. |

Chrome primary documentation: https://developer.chrome.com/docs/capabilities/bluetooth . Android primary docs: https://developer.android.com/develop/connectivity/wifi/wifip2p and https://developer.android.com/develop/connectivity/bluetooth . Internet private rooms remain the first networking goal; nearby hosting follows. No browser flags, authentication workarounds or new permissions were requested from the owner during this sprint.

## Original design lessons

- Call of Duty: Mobile's official store highlights customizable controls/communication (https://www.callofduty.com/en/store/games/mobile). Use clear, adjustable touch targets and understandable settings; no weapon loop, branded HUD, maps or assets are copied. The companion mobile control guide reinforces separate move/look surfaces: https://www.callofduty.com/guides/training/call-of-duty-guides-warzone-mobile-how-to-play . It is a Warzone Mobile reference, not evidence about CHASE AM or a claim that the two products are identical.
- Dead by Daylight's official gameplay page describes cooperation, escape, noisy rushed actions and environmental evasion: https://deadbydaylight.com/game/ . CHASE AM applies original limited rest, noisy sprint reports and Nigerian street routes; it does not copy generators, hooks, horror characters or maps.
- Identity V's official updates expose objective-progress clarity and distinct survivor/hunter roles (https://www.identityvgame.com/en/news/announcement/20251023/35288_1266491.html). The inferred lesson is readable objective/status feedback and teamwork; no cipher machines, character skills, branded presentation or artwork are copied.

These are design inferences, not benchmark gameplay tests or proof that CHASE AM has the polish of established titles.

## Deferred milestones

After owner graphical/Android acceptance: Stage B 2v2 AI with Runner teammate behavior and bounded rescue experiment; Stage C 3v3 only after profiling. Hybrid mission gates remain a separate tested migration. Continue the rigged-human plan from 0.8 with original/licensed art and locomotion, preserving procedural fallback. Keep two parked keke until a separate driving/traffic/camera/collision milestone. Preserve fictional POS/shops/markets and authorized clearly identified sponsored buildings/vehicles later, with no active-game ad interruption, real brands without approval, or payments in this sprint. Larger Nigerian districts follow proven chase/network performance.
