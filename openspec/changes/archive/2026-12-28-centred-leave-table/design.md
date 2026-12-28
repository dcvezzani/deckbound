## Context

`InfoActions` (`client/src/deck/DeckTable.tsx`) renders `<div class="actions dk-info-actions">` with the `Dial` (Leave table) and a hint `<span>`. `.dk-info-actions` in `deck.css` is a wrapping row, so the button sits left with the hint beside it.

## Decisions

- CSS only: `.dk-info-actions { flex-direction: column; align-items: center; text-align: center; }` (the `.actions` grid, if any, is overridden with `display: flex`). The hint takes the full width under the button.
- The ring's `centred` placement stays, so it is still centred if the panel is narrower than the screen.

## Risks / Trade-offs

- None beyond layout: the spectator's `.actions` without `.dk-info-actions` is untouched.

## As built

- `.dk-info-actions` in `deck.css`: a centred flex column with an 8 px gap. `e2e/centred-info-dial.spec.ts` checks the button and the hint are centred, the hint below the button.
