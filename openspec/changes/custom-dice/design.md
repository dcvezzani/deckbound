## Context

`shared/src/dice.ts` holds dice as `DiceSet { counts: { d4…d20 }, preset }`. A die's id is its kind and ordinal (`d6-2`); picks, presets, values and the last roll all use those ids. `Zone.dice` is copied as JSON into setups and saved zones. Rolls store the side as a number, and roll text is worked out from the ids each time.

## Goals / Non-Goals

**Goals:** any side count, colors, reusable designs with symbolic sides, and no loss for existing tables, setups and saved zones.

**Non-Goals:** images on sides (`dice-images`), 3D dice, weighted sides, sharing designs other than through setups and saved zones.

## Decisions

### A zone holds a list of dice entries
`DiceSet` becomes `{ dice: DieEntry[], preset? }`, with `DieEntry { key, sides, count, color?, glyph?, design? }` and `design { name, faces }`. The die ids stay `<key>-<ordinal>`. Counts of 1 to 20 per entry, 20 in total.

Old sets are converted on read: `counts: { d6: 3 }` becomes `{ key: 'd6', sides: 6, count: 3 }`. Because the key is the old kind, existing ids, picks and values stay valid. The conversion sits in the shared schema (a preprocess, so setups, saved zones and actions get it) and in `migrateState` for stored tables, including rewind snapshots.

Keys are unique in the zone and never reused for a different die while editing: a second d6 entry gets `d6b`, a design gets a short random key. Changing an entry's color keeps its key, so picks and values stay.

*Alternative:* keep `counts` and add a second list for designs. Rejected: two entries of the same kind in different colors would still not fit, and every helper would handle two forms.

### Only changed sides are stored
`faces` maps a side's number to `{ kind: 'text' | 'icon' | 'number', text?, icon?, name?, value? }`. A side that is missing reads its own number and counts as that number. A d100 with three special sides stores three entries. This also makes "continue the numbering" and the warning on removing changed sides simple.

### Values stay side numbers
`diceValues` keeps the side that came up (1 to n); what it shows is looked up in the entry. The server still uses `rng.int(sides) + 1`, so replays stay the same.

### A roll keeps its own text
`lastRoll` gains `results: string` made when rolled, since the dice can change afterwards. Rolls without it are worked out as today. The log already stores finished text.

Text: entries are named in the zone's order, "2d6" for plain dice and "2 House die" for designs. Results are joined with " + " and end in a total when more than one die was rolled and a rolled side has a number; with no numbers they are joined with ", " and have no total. The design's name is not made plural, because names can be in any language.

### 1,000 sides at most
The number is a guard against typing mistakes and oversized messages (the socket refuses messages over 1 MB). A fully customized 1,000-sided design is about 80 KB; the server refuses a zone whose dice are over 300 KB, with a message saying so.

### My dice is a table like saved zones
`saved_dice (id, owner_id, name, def_json, created_at, updated_at)` with `/api/dice` routes following `server/src/zones.ts`, up to 200 designs. Names are unique per player. Tables never refer to a design's id; they hold a copy.

### Icons
About 40 icons as SVG paths in the client, addressed by a fixed name (heart, star, lightning, skull, shield, sword, coin, arrow…), drawn in the glyph color. The shared schema lists the names so the server can refuse unknown ones. The set must have a licence that allows shipping it; any credit it asks for goes into the repository.

### Drawing
One `DieFace` draws a shape, then the glyph scaled to the shape's inner box, so "1000" and a wide emoji fit. New shapes: coin (circle) for 2 and a rounded octagon for counts without a known shape.

### The form
Dice fields become a list of entries, each with a stepper, a color button and Remove, and **+ Add dice**: quick buttons d4 to d20, a box for another number of sides, and the player's own designs. The table default stays as it is.

## Risks / Trade-offs

- [An old client open during the deploy reads the new dice form] → the update bar already asks for a reload; old clients show no dice rather than failing, which is checked in a test.
- [Long result text with many symbolic dice] → the last-roll line wraps, as now.
- [Emoji look different on each device] → icons are the default choice in the side editor; emoji are the alternative.

## As built

- `lastRoll` stores the whole result as `text` ("2 House die: Lightning + Heart (2) = 2"), not only the results. Rolls without it are worked out from their old ids.
- Old counts are read as entries in the schema, in `migrateState`, in the reducer (so stored actions replay) and when the server reads stored setups and saved zones.
- Tables also send an empty `counts` with the dice, so an app opened before the update shows no dice until it reloads, instead of failing.
- 60 icons from Phosphor Icons (MIT), with the licence in `client/src/deck/dieIcons.ts`.
- Plain dice without a chosen number color use black or white, whichever is easier to read on the die color.
- Adding a die that is already in the zone (same sides, colors and design) raises its count; otherwise it becomes a new entry. A number side of a design can also show any other number, for example a d6 with 0, 1, 1, 2, 2, 3.
- Copying a design is a new design saved under "<name> copy"; renaming is part of editing.
- The lobby has a Dice button. With five buttons its bar was wider than a phone, so the links now take their own row there.
