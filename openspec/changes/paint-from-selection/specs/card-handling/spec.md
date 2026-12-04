## MODIFIED Requirements

### Requirement: Paint selection
While cards in a zone are selected and the selection toolbar's Paint toggle is on (its default), a scrub in that zone that starts on a selected card SHALL select every card it passes over, and one that starts on an unselected card SHALL clear the selection and only preview. Tapping a selected card SHALL deselect it. While Paint is off, scrubbing SHALL only telescope and magnify, so a card can then be tapped. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then presses it and scrubs across four more
- **THEN** five cards are selected

#### Scenario: Look without painting
- **WHEN** a player with two cards selected turns Paint off, scrubs across a large spread and taps the card left in focus
- **THEN** only that card is added to the selection

#### Scenario: Paint from the selected card
- **WHEN** a player taps the 10th card of a 30-card hand, then presses that card and slides across the next three
- **THEN** four cards are selected

#### Scenario: Start elsewhere to clear
- **WHEN** a player with three cards selected in a hand starts a scrub on an unselected card of that hand
- **THEN** nothing is selected, and the scrub only previews
