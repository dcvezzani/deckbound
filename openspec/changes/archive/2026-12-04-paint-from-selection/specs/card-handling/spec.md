## MODIFIED Requirements

### Requirement: Paint selection
While cards in a zone are selected and the selection toolbar's Paint toggle is on (its default), a scrub in that zone that starts on a selected card SHALL select every card it passes over, and one that starts on an unselected card SHALL deselect every card it passes over. Tapping a selected card SHALL deselect it. While Paint is off, scrubbing SHALL only telescope and magnify, so a card can then be tapped. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then presses it and scrubs across four more
- **THEN** five cards are selected

#### Scenario: Look without painting
- **WHEN** a player with two cards selected turns Paint off, scrubs across a large spread and taps the card left in focus
- **THEN** only that card is added to the selection

#### Scenario: Paint from the selected card
- **WHEN** a player taps the 10th card of a 30-card hand, then presses that card and slides across the next three
- **THEN** four cards are selected

#### Scenario: Erase from an unselected card
- **WHEN** a player with the 3rd, 4th and 5th cards of a hand selected starts a scrub on the 2nd card and slides across the 3rd and 4th
- **THEN** only the 5th card is still selected
