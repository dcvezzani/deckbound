## 1. Implementation

- [x] 1.1 `Dial`: `home` action, `current` state following the focus and taps, kept on close, focus opening on it, fallback to `home`; the button shows and does the effective action
- [x] 1.2 Full view's `SelectDial`: home Select (Actions when Select does not apply); labels Select / Selected ✓
- [x] 1.3 Info: Leave table in the ring (home), confirm before leaving from either place
- [x] 1.4 Unit tests: effective action and fallback

## 2. Tests

- [x] 2.1 e2e (phone): full view dial to Flip, tap outside, the button reads Flip and flips; next card keeps it; a card without it shows Select; reopening resets
- [x] 2.2 e2e (phone): Info dial to Settings, button opens Settings; reopening Info resets to Leave table; Leave table in the ring asks first
- [x] 2.3 Run lint, `npm test` and the full e2e suite
