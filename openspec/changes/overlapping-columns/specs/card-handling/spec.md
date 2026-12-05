## ADDED Requirements

### Requirement: Scrubbing overlapped columns
Sliding sideways along an overlapped group's headers SHALL telescope its columns: the column under the finger opens wide with bigger cards while its neighbours make room. An opened column SHALL tighten its cascade so its height stays about the same, never so tight that a card's corner index is hidden. On lift the group SHALL rest on that column until a press outside the group. The cards SHALL keep the usual column gestures.

#### Scenario: Open a column from the headers
- **WHEN** a player slides along the headers of seven overlapping columns and lifts over P5
- **THEN** P5 stays open with bigger cards, about as tall as before, and its neighbours make room

#### Scenario: Look through an opened column
- **WHEN** a player slides down the cards of an opened column
- **THEN** the loupe shows each card under the finger, as when scrubbing any column

#### Scenario: Drag a run out of an overlapped column
- **WHEN** a player presses the second card of an overlapped column and pulls it sideways onto another zone
- **THEN** that card and the cards on top of it move, as from any column
