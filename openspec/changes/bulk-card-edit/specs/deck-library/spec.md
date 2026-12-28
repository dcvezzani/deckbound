## MODIFIED Requirements

### Requirement: Card management within a deck
The owner SHALL be able to add, edit, duplicate, reorder and remove card definitions in a deck, edit several selected cards at once, and copy card definitions from any deck they can view into a deck they own.

#### Scenario: Duplicate a card
- **WHEN** an owner duplicates the card "Knight"
- **THEN** a new card "Knight (copy)" with identical artwork, metadata, abilities and count is added after it

#### Scenario: Copy cards from another deck
- **WHEN** a player selects 4 cards in a public deck owned by someone else and copies them into their own deck
- **THEN** the 4 card definitions are added to their deck as independent copies, and the source deck is unchanged

#### Scenario: Bulk count change
- **WHEN** an owner selects 10 cards, opens Edit…, sets Copies to 2 and applies
- **THEN** all 10 cards have an instance count of 2

## ADDED Requirements

### Requirement: Editing several cards at once
With cards selected, the deck editor SHALL offer Edit…, a sheet that sets name (or numbers the cards in list order), description, back artwork (or the deck back), copies and properties (set, add or remove a key) on all of them. Each field SHALL show the value the cards share or "Mixed". Only the fields the owner changes SHALL be applied; the rest keep each card's own value. The change SHALL be part of the draft until saved.

#### Scenario: Rename and number rule pages
- **WHEN** Dave selects IMG_0994, IMG_0995 and IMG_0996, opens Edit…, types "Instructions", ticks Number them and applies
- **THEN** the cards are named "Instructions 1", "Instructions 2" and "Instructions 3" in list order, and the deck shows Unsaved

#### Scenario: Set a property on mixed cards
- **WHEN** two of three selected cards have `type = rules` and one has no `type`, and Dave sets `type` to "rules" and applies
- **THEN** all three cards have `type = rules`, and their other properties are unchanged

#### Scenario: Remove a property from all
- **WHEN** Dave removes the `cost` property in the sheet and applies
- **THEN** none of the selected cards has `cost`

#### Scenario: Use the deck back
- **WHEN** Dave selects cards that have their own backs and chooses Use deck back
- **THEN** those cards show the deck's default back when face down

#### Scenario: Untouched fields keep their values
- **WHEN** Dave changes only Copies to 2 for cards with different names and descriptions
- **THEN** each card keeps its own name and description

#### Scenario: Discard undoes a bulk edit
- **WHEN** Dave applies a bulk edit and then taps Discard
- **THEN** the cards are as they were when the deck was last saved

### Requirement: Auto-crop fronts of several cards
The Edit N cards sheet SHALL offer Auto-crop fronts, showing how many selected fronts can be cropped. If any of those fronts were already edited by hand, the owner SHALL choose to skip or re-crop them before applying. Applying SHALL crop each front from its original as Auto-crop on import does and use the result for that card in the draft; fronts with no original or no card found SHALL stay, and the result SHALL say how many were cropped and skipped.

#### Scenario: Crop the fronts of imported photos
- **WHEN** Dave selects 10 cards whose fronts are photos with originals, ticks Auto-crop fronts and applies
- **THEN** each card's front is its photo cropped to the card, the deck shows Unsaved, and the result says "Auto-cropped 10 fronts"

#### Scenario: Keep fronts edited by hand
- **WHEN** 2 of the selected fronts were edited by hand and Dave ticks Auto-crop fronts
- **THEN** he is asked to skip or re-crop them, and choosing Skip leaves those 2 fronts as they were

#### Scenario: Re-crop fronts edited by hand
- **WHEN** Dave chooses Re-crop for the fronts edited by hand and applies
- **THEN** those fronts are replaced by Auto-crop's result, and Edit image… still opens their originals

#### Scenario: Fronts without originals
- **WHEN** 2 of the selected cards were copied from another deck and Dave applies Auto-crop fronts
- **THEN** their fronts stay, and the result says 2 have no original

