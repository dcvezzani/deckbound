## MODIFIED Requirements

### Requirement: Paint selection
Once at least one card in a zone is selected, scrubbing in that zone SHALL paint the selection while the selection toolbar's Paint toggle is on (its default): a scrub SHALL select every card it passes over, whether it starts on an unselected card or on a selected one. Tapping a selected card SHALL deselect it. While Paint is off, scrubbing SHALL only telescope and magnify, so a card can then be tapped. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then scrubs from an unselected neighbour across four more
- **THEN** five cards are selected

#### Scenario: Look without painting
- **WHEN** a player with two cards selected turns Paint off, scrubs across a large spread and taps the card left in focus
- **THEN** only that card is added to the selection

#### Scenario: Paint from the selected card
- **WHEN** a player taps the 10th card of a 30-card hand, then presses that card and slides across the next three
- **THEN** four cards are selected
