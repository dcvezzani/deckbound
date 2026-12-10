## ADDED Requirements

### Requirement: A ring of card actions on Select
In full view, pressing the Select button and sliding SHALL open a ring of the shown card's actions, raised so its lowest action sits clear above the button and the finger, and the whole ring fits on screen. It SHALL offer, each only when it applies: Select, Flip, Rotate (a quarter turn), Point, Show (one's own hidden card, to everyone), Peek (a face-down card) and Edit card (one's own private card). A tap without sliding SHALL still toggle the selection. Select SHALL show a dotted ring.

#### Scenario: Tap still selects
- **WHEN** a player taps Select in full view
- **THEN** the card is selected and no ring opens

#### Scenario: Only what applies
- **WHEN** a player opens the ring on a face-up card on the Table
- **THEN** it offers Select, Flip, Rotate and Point, and no Show or Peek

### Requirement: Dialling through the ring
While the ring is open and the finger is down, the action under the finger (its direction from the ring's centre) SHALL have the focus, once the finger has moved from where the ring opened. The focused action SHALL be the largest, its neighbours progressively smaller, and the centre SHALL show its name; each change of focus SHALL give a short vibration where supported. Focus SHALL start on Select.

#### Scenario: Circle to Flip
- **WHEN** a player opens the ring and moves their finger round until Flip is focused
- **THEN** Flip is the largest button, its neighbours are a little smaller, and the centre reads "Flip"

#### Scenario: Reduced motion
- **WHEN** a player who prefers reduced motion dials to Flip
- **THEN** the sizes stay the same and Flip has an outline

### Requirement: Acting from the ring
Releasing the finger SHALL leave the ring open with its focus. Tapping an action SHALL do it and close the ring; tapping the centre SHALL do the focused action and close the ring; tapping outside the ring SHALL close it without acting. Full view SHALL stay open and show the card's new state.

#### Scenario: Slide, release, tap the centre
- **WHEN** a player slides to Flip, lifts their finger and taps the centre
- **THEN** the card turns over for everyone, the ring closes, and full view shows the card's other side

#### Scenario: Tap outside
- **WHEN** a player opens the ring, lifts their finger and taps outside it
- **THEN** the ring closes and nothing changes
