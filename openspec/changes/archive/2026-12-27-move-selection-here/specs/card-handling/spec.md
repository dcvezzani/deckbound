## ADDED Requirements

### Requirement: Moving the selection to a zone
While a player has cards selected, the actions sheet of a pile, spread, column or free zone SHALL offer Move N selected cards here, except on a zone that holds every selected card and for spectators. Choosing it SHALL move every selected card there as one move, placed and turned as a drop of the same cards on that zone would be, with one log entry and one Undo step, then clear the selection and leave the player where they are.

#### Scenario: Sharing out to a column further down
- **WHEN** Dave selects the 8 and 9 of diamonds in Captured, scrolls down, taps P4's name and chooses Move 2 selected cards here in its sheet
- **THEN** both cards are at the end of P4 in that order, Captured no longer holds them, the selection is clear and Dave still sees P4

#### Scenario: A pile in another area
- **WHEN** Dave selects a card in his hand and one in Captured, taps the Tableau tab, taps the Heroes pile and chooses Move 2 selected cards here
- **THEN** both cards are on top of Heroes, and Dave sees Tableau

#### Scenario: Not where the cards already are
- **WHEN** Dave selects two cards in Captured and taps Captured's name
- **THEN** its sheet offers Point out and no Move selected cards here

#### Scenario: One Undo
- **WHEN** Dave moves two selected cards from two zones to P4 this way and taps Undo
- **THEN** both cards are back where they were

### Requirement: A hint for moving the selection
The first time a player selects cards on a browser, a hint above the selection toolbar SHALL say "Tap a zone's name to move them there". It SHALL close with its × button or when the player first moves a selection to a zone from its actions, and SHALL NOT show again on that browser.

#### Scenario: Shown once
- **WHEN** Dave selects a card for the first time, closes the hint, clears the selection and selects another card
- **THEN** the hint showed the first time and not the second
