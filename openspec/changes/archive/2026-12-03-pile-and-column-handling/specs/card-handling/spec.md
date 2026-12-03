# Spec Delta

## ADDED Requirements

### Requirement: Looking through a pile
Pressing a pile and sliding sideways SHALL fan the pile out in place as a temporary row, bottom card at the left and top card at the right, showing each card the player can see face up and the others as backs, with the card under the finger in the loupe. The fan SHALL stay open after the finger lifts, until the player taps outside it, taps its close button, or the pile is emptied.

#### Scenario: Look through the discard pile
- **WHEN** a player presses the Discard pile and slides along it, then lifts the finger
- **THEN** the pile is shown as a row in its zone, each face-up card visible, and it stays open

### Requirement: Handling cards in an open pile
While a pile's fan is open, its cards SHALL be handled like a spread's: tap to select, scrub to preview or paint the selection, pull up to drag the card or the selection, and use the selection toolbar (for example Flip). Dragging a selected card SHALL carry the selection in pile order.

#### Scenario: Flip the third card of a pile
- **WHEN** a player opens a pile's fan, taps its third card from the top and taps Flip
- **THEN** that card turns over in place in the pile for everyone

### Requirement: Magnifying while scrubbing
While a player scrubs a spread, a hand or an open pile fan to preview, the cards near the finger SHALL grow, largest under the finger, and return to size as the finger moves on or lifts.

#### Scenario: Fisheye on a spread
- **WHEN** a player slides a finger along a spread of ten cards
- **THEN** the card under the finger and its neighbours are drawn larger, and the effect follows the finger

### Requirement: Scrubbing a column
Sliding a finger up or down along a column SHALL preview its cards in the loupe and, once a card in the column is selected, paint the selection, as scrubbing does along a row. Pulling a card sideways out of a column SHALL start a drag.

#### Scenario: Select three cards in a column
- **WHEN** a player taps one card in a column and slides down across the next two
- **THEN** three cards are selected

### Requirement: Moving a column run
Dragging a card in a column that is not selected SHALL carry that card and every card cascaded on top of it, in order. Dragging a selected card SHALL carry the selection.

#### Scenario: Move a solitaire run
- **WHEN** a column holds K, Q, J and 10 (10 on top) and a player pulls the Q sideways onto another column
- **THEN** Q, J and 10 move together, in that order, and K stays
