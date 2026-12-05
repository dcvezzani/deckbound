## 1. Client

- [ ] 1.1 `DragAids` measures from the header (`.dk-top`) instead of the Areas tabs: corners and the scroll-up edge span from the header's top line to the board, shown with the header folded or not; the bottom edge always shows while dragging

## 2. Tests

- [ ] 2.1 e2e (phone, header folded): a card dragged from a column and held over the title row scrolls the board up and drops on a zone above; holding at the header's left end opens the area map; the bottom edge still scrolls down
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
