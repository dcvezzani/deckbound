## ADDED Requirements

### Requirement: Scrubbing overlapped columns
A press on an overlapped group's header or on its space without a card SHALL scrub freely in both directions until lift, only looking: across, the column under the finger comes to the front; down, its cards magnify and the loupe shows the card under the finger. On lift the column SHALL open with bigger cards, tightening its cascade to keep about its height, and rest on that card; a press on a card SHALL keep the usual column gestures.

#### Scenario: Look around freely
- **WHEN** a player presses the headers of seven overlapping columns, slides across to P5, then down its cards and back across to P6
- **THEN** the column under the finger comes to the front, the loupe follows the card under the finger, and no selection changes

#### Scenario: Rest where the finger lifted
- **WHEN** a player scrubbing freely lifts over the third card of P5
- **THEN** P5 opens with bigger cards, about as tall as before, with its third card and neighbours still magnified, until a press outside the group

#### Scenario: Scroll past the group
- **WHEN** a player swipes up on an overlapped group's space without a card
- **THEN** the board scrolls and nothing is scrubbed; a sideways start there, or any start on a header, scrubs freely

#### Scenario: Paint in the resting column
- **WHEN** a player taps a card of the resting P5, then presses that card and slides down across the next two
- **THEN** three cards of P5 are selected, as when painting in any column

#### Scenario: Drag a run out of an overlapped column
- **WHEN** a player presses the second card of an overlapped column and pulls it sideways onto another zone
- **THEN** that card and the cards on top of it move, as from any column
