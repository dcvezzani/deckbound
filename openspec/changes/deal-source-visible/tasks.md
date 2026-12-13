## 1. Implementation

- [x] 1.1 Setups.tsx: "From:" deck label or dropdown for zones that deal; nothing for zones that deal nothing
- [x] 1.2 Setups.tsx: "Hand cards deck" dropdown with two or more slots and hands dealt; first slot clears `hands.slot`
- [x] 1.3 Removing a deck slot clears zone and hand references to it

## 2. Tests

- [x] 2.1 e2e: a setup with Main and Characters slots; a zone deals 1 from Characters, hands deal 5 from Characters; applied, each hand and that zone hold Characters cards and Main is untouched; with one slot, a dealing zone reads "From: Main" and a zone that deals nothing shows no deck
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
