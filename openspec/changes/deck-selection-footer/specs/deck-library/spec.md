## ADDED Requirements

### Requirement: Selection footer in the deck editor
While any card is selected, the deck editor SHALL show a footer fixed to the bottom of the screen, in place of a bar above the list, naming how many are selected and offering ↑ ↓, Move to…, Duplicate, Edit…, Remove, Select all and Clear. When it does not fit on one line, Move to…, Duplicate, Remove and Select all SHALL go into More…. Clear or removing the cards SHALL hide it.

#### Scenario: Always in view
- **WHEN** the owner selects a card and scrolls to the bottom of a long list
- **THEN** the footer stays at the bottom of the screen with "1 selected"

#### Scenario: Compact on a phone
- **WHEN** the owner selects cards on a phone
- **THEN** the footer shows ↑ ↓, Edit…, More… and Clear, and More… offers Move to…, Duplicate, Remove and Select all

### Requirement: Moving several cards
The footer's ↑ and ↓ SHALL move the selected cards together one place earlier or later, keeping their order; selected cards not next to each other SHALL first be gathered at the first (↑) or last (↓) of them. Move to… SHALL offer To the top, To the bottom, and Before any card not selected. A button SHALL be disabled when it would change nothing. The selection SHALL stay, and the change SHALL be part of the draft.

#### Scenario: Move a run up
- **WHEN** cards 3 and 4 of a list are selected and the owner taps ↑
- **THEN** they are cards 2 and 3, in the same order, and still selected

#### Scenario: Gather a scattered selection
- **WHEN** cards 2 and 5 are selected and the owner taps ↓
- **THEN** card 2 moves to just before card 5, and the next ↓ moves both one place later

#### Scenario: Move before a card
- **WHEN** the owner selects two Pirate ships and chooses Move to… → Before Merchant ship - 2
- **THEN** both Pirate ships sit just before Merchant ship - 2

### Requirement: Duplicating several cards
The footer's Duplicate SHALL copy each selected card just after its original, named as the row's duplicate names it ("<name> (copy)"), and select the copies instead of the originals. The change SHALL be part of the draft.

#### Scenario: Duplicate two cards
- **WHEN** the owner selects Merchant ship - 3 and Merchant ship - 4 and taps Duplicate
- **THEN** "Merchant ship - 3 (copy)" follows Merchant ship - 3, "Merchant ship - 4 (copy)" follows Merchant ship - 4, and the two copies are selected
