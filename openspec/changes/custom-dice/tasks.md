## 1. Shared

- [x] 1.1 `DieEntry` list, ids and limits; convert old `counts` in the schema and `migrateState`; tests with old tables, setups and saved zones
- [x] 1.2 Faces: number, text, icon, name and value; labels and roll text with the total rule; tests
- [x] 1.3 Reducer: roll any side count, `results` on the last roll, prune values, preset and picks by entry; tests
- [x] 1.4 Size limit and unknown icons are refused

## 2. Server

- [x] 2.1 `saved_dice` migration and `/api/dice` list, save, rename, copy and delete; tests for privacy and taken names

## 3. Client

- [x] 3.1 Icon set with a fitting licence, shipped with the app
- [x] 3.2 Die drawing: coin and neutral shape, glyph fitting, colors, screen reader names
- [x] 3.3 My dice page and editor: sides, side editor, colors with contrast warning, live preview, warning on dropping changed sides; link from the lobby
- [x] 3.4 Dice fields as a list: any side count, colors, own designs; in Add zone, Edit zone and the setup editor
- [x] 3.5 Dice zone, Roll for sheet and zone summaries use the new entries

## 4. Tests

- [x] 4.1 e2e (phone): design a die, add it with a d7 and two colors of d6, roll, both players see the same named result
- [x] 4.2 e2e: editing the design later leaves the table's copy; a setup carries it to another player
- [x] 4.3 Lint, typechecks and the touched tests (CI runs the full suite)
