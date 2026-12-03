# Tasks

## 1. Full view

- [ ] 1.1 Turn the card info sheet into full view with Card and Details modes (thumbnail plus details), a close button, and the mode remembered per device; verify unit tests for the mode storage (including storage unavailable) and an e2e scenario that the mode is remembered after closing
- [ ] 1.2 Swipe left/right (and arrow keys) through the zone's cards in its order, hidden cards as backs with their position; verify a unit test of the navigation order and an e2e scenario swiping to the next hand card

## 2. Opening

- [ ] 2.1 Open full view by holding still on a card (instead of starting a preview), and from right-click, Info and Top card info; remove opening on double tap; verify an e2e scenario that holding a hand card opens full view and leaves it unselected, and that sliding still previews

## 3. Integration

- [ ] 3.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Apply together with `pile-and-spread-selection` (double tap flips).
- Archive the change after it is deployed and checked.
