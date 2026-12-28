## ADDED Requirements

### Requirement: Place markers
A seated player SHALL be able to choose where player markers sit on the cards of a deck: Place marker in full view's ring shows a sample marker on the card that they can drag, or move by tapping a spot, then Save, Cancel or Reset to the top-left corner. The marker SHALL stay inside the card. Saving SHALL set the spot for every card of that deck, for everyone at the table and at every card size, and SHALL be logged. Each deck SHALL keep its own spot.

#### Scenario: Drag the marker
- **WHEN** Dave chooses Place marker on a Loot card, drags the sample marker to the bottom-left corner and saves
- **THEN** markers on every Loot card sit at the bottom-left for Dave and Juventa, and the log reads "Dave moved the Loot markers"

#### Scenario: Tap a spot
- **WHEN** Dave chooses Place marker and taps near the card's right edge
- **THEN** the sample marker moves there, kept fully inside the card

#### Scenario: Cancel
- **WHEN** Dave moves the sample marker and taps Cancel
- **THEN** the Loot markers stay where they were and nothing is logged

#### Scenario: Reset
- **WHEN** the Loot markers sit at the bottom-left and Dave chooses Place marker, Reset to corner, then Save
- **THEN** the Loot markers are back at the top-left corner

#### Scenario: Another deck
- **WHEN** the Loot markers have been moved
- **THEN** markers on cards of another deck at the table stay in their own spot
