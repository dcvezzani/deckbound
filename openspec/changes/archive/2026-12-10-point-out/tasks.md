## 1. Server and protocol

- [x] 1.1 `table.point` client and server messages (shared/src/protocol.ts)
- [x] 1.2 Table: seated check, 1 s cooldown, resolve and re-map handles per viewer, own-hand fallback; hub case (server)
- [x] 1.3 Unit tests: broadcast with per-viewer handles, cooldown, spectator refused, own-hand cards give `hand` to viewers who cannot see them

## 2. Client

- [x] 2.1 `usePoints` store with 3 s expiry; message handling
- [x] 2.2 Point in the selection bar; Point out in the pile sheet and a header popover for other zones
- [x] 2.3 Pulse ring and name tag on cards and zones (deck.css), reduced-motion steady ring
- [x] 2.4 Off-screen fallbacks: area tab or chip pulse with a note

## 3. Tests

- [x] 3.1 e2e: Dave points at a Table card and Sam sees the pulse and name; Point out on Discard; a card in another area pulses the tab with the note; a card in Dave's hand pulses for Sam viewing Dave's side and Dave's chip for Kim
- [x] 3.2 Run `npm test` and `npx playwright test --trace off`
