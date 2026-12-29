## 1. Shared and server

- [x] 1.1 Image kind of side in the schema, labels and roll text; tests
- [x] 1.2 Square rendering from an original or library image; tests
- [x] 1.3 `canFetch` for tables, setups, saved zones and designs; refuse images the sender may not see; tests for allowed and refused players
- [x] 1.4 `referenced()` covers designs, saved zones, setups, table states and actions; tests including going back
- [x] 1.5 Library usage counts dice and blocks deletion; tests

## 2. Client

- [x] 2.1 Image choice in the side editor: library picker, upload and square crop, preview at table size
- [x] 2.2 Image sides in the die drawing, with loading and missing states
- [x] 2.3 "Used by" text in the image library names dice

## 3. Tests

- [x] 3.1 e2e (phone, two players): put an image on a side, add the die, roll, the other player sees the image
- [x] 3.2 Lint, typechecks and the touched tests (CI runs the full suite)
