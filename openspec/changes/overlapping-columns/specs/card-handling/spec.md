## ADDED Requirements

### Requirement: Scrubbing overlapped columns
A press on an overlapped group's header strip or its space without a card SHALL scrub until lift, only looking. Along the headers, or sideways, the finger SHALL pick the column under it, keeping the spread order, and show its top card large. Sliding down SHALL scrub that column's cards as any column scrub, with the column in front so its magnified cards show; back up or a wide sideways move picks again. On lift down a column it SHALL rest in front on that card. Headers SHALL never be covered.

#### Scenario: Pick a column along the headers
- **WHEN** a player presses P1's header of seven overlapping columns and slides along the headers to P5
- **THEN** P5's header is marked and its top card shows large, the columns keep their spread order, and no selection changes

#### Scenario: Scrub down the picked column
- **WHEN** the player then slides down P5's cards to its third card
- **THEN** P5 comes in front of its neighbours, its cards magnify around the finger and the loupe follows, as in any column scrub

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
