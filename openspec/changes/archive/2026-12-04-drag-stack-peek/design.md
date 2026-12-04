## Decisions

- The Ghost renders the first carried card (`hs[0]`) before the top card (`hs[hs.length - 1]`), so it sits behind; it is raised about a quarter of a card and turned the other way (+5° against the top card's −5°), so its top edge and corner index show above the top card.
- One card carried: unchanged (no peek). Two or more: the peek shows even when it is the card right under the top.
- The count badge stays on the top card.
