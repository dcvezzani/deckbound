## ADDED Requirements

### Requirement: Scrubbing overlapped columns
A press on an overlapped group's headers or empty space SHALL scrub until lift, only looking. Along the headers or sideways it SHALL pick the column under it, raised and magnified around its top card. Sliding down SHALL scrub that column's cards as any column scrub, the column in front; back up or sideways picks again. On lift the column SHALL rest on top of both neighbours, on the card lifted on (on the headers, its top card). Headers SHALL never be covered.

#### Scenario: Pick a column along the headers
- **WHEN** a player presses P1's header of seven overlapping columns and slides along the headers to P5
- **THEN** P5's header is marked, P5 rises above both neighbours with its cards magnified around its top card, the loupe shows that card, and no selection changes

#### Scenario: Lift on the headers
- **WHEN** a player slides along the headers to P5 and lifts there
- **THEN** P5 rests on top of both neighbours with its top card magnified, as a spread rests on the card lifted on

#### Scenario: Lift over the headers after scrubbing cards
- **WHEN** a player slides down P6's cards, back up and lifts over P6's header
- **THEN** P6 rests on top on its top card, as after a lift on the headers

#### Scenario: Columns to the right sit lower
- **WHEN** P5 rests in front
- **THEN** P4 sits above P3 and so on leftwards, and P6 sits above P7, each column to the right below the one to its left, as cards around a spread's card in focus

#### Scenario: Scrub down the picked column
- **WHEN** the player then slides down P5's cards to its third card
- **THEN** P5 stays in front of its neighbours, its cards magnify around the finger and the loupe follows, as in any column scrub

#### Scenario: Rest where the finger lifted
- **WHEN** the player lifts over the third card of P5
- **THEN** P5 stays in front with its third card and neighbours magnified, the group keeps its layout and height and every header stays visible, until a press outside the group

#### Scenario: Scroll past the group
- **WHEN** a player swipes up on an overlapped group's space without a card
- **THEN** the board scrolls and nothing is scrubbed; a sideways start there, or any start on a header, scrubs

#### Scenario: Paint in the resting column
- **WHEN** a player taps a card of the resting P5, then presses that card and slides down across the next two
- **THEN** three cards of P5 are selected, as when painting in any column

#### Scenario: Drag a run out of an overlapped column
- **WHEN** a player presses the second card of an overlapped column and pulls it sideways onto another zone
- **THEN** that card and the cards on top of it move, as from any column
