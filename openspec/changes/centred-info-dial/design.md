## Context

`Dial` (`client/src/deck/CardDial.tsx`) opens a fixed-position ring at `ringCentre(button centre, r, screen)` (`client/src/deck/dial.ts`): x is the button's, clamped to `r + margin` from the sides (margin 36), y is `r + lift` above the button, clamped the same way. The ring's disc (`.dk-dial::before`) reaches `r + 44` px from the centre.

## Decisions

- `ringCentre(button, r, screen, margin = 48, lift = 84, centred = false)`: the default margin rises from 36 to 48 so the disc (r + 44) clears the edge with a few pixels to spare; with `centred`, x is `screen.w / 2` (still clamped). The y placement is unchanged.
- `Dial` gains a `centred` prop passed through to `ringCentre`; Info's `InfoActions` sets it. Full view's Select ring is left as is (its button is already centred).
- On a 375 px phone with r = 96: pad = 144, so x stays within 144…231 and the disc (140 px) stays inside.

## Risks / Trade-offs

- A ring opened very high or low moves 12 px further in than before → negligible.

## As built

- `ringCentre(button, r, screen, margin = 48, lift = 84, centred = false)`; `Dial`'s `centred` prop; Info's Leave table passes it. Unit test in `client/src/deck/dial.test.ts` (the existing edge case now clamps to 148). e2e: `e2e/centred-info-dial.spec.ts` on a phone (the ring element is a zero-size point, so its centre is read with `getBoundingClientRect`; the disc from its `::before`).
