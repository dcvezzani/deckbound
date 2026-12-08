## 1. Shared and server

- [ ] 1.1 `REACTIONS` list, `chat.react` client message, `reaction?` on `ChatMessage` (shared/src/protocol.ts)
- [ ] 1.2 Hub/chat: seated players only, one per second, post as room chat with the reaction id on the broadcast (server/src/hub.ts, server/src/chat.ts)
- [ ] 1.3 Server tests: posts the emoji text with the id; spectator refused; host-muted refused; second within a second refused; personal mute hides it

## 2. Client

- [ ] 2.1 ☺ button in the hand header (open or folded, hidden while carrying) and the tray (send, close on tap/outside/Escape)
- [ ] 2.2 Reaction bubbles: from the sender's chip for ~3 s, or stacked at the top of the board naming the sender when chips are folded or off-screen; reduced motion
- [ ] 2.3 Unit tests for the bubble list (adds, expires, ignores history and other tables)

## 3. Tests

- [ ] 3.1 e2e (two phones): Sam reacts from his hand header; Dave sees the bubble from Sam's chip and the room-chat line; with chips folded Dave sees it at the top; spectator has no button
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
