## MODIFIED Requirements

### Requirement: Dialling through the ring
While the ring is open and the finger is down, the action under the finger (its direction from the ring's centre) SHALL have the focus, once the finger has moved from where the ring opened. The focused action SHALL be the largest, its neighbours progressively smaller, and the centre SHALL show its name; each change of focus SHALL give a short vibration where supported. Focus SHALL start on Select.

#### Scenario: Circle to Flip
- **WHEN** a player opens the ring and moves their finger round until Flip is focused
- **THEN** Flip is the largest button, its neighbours are a little smaller, and the centre reads "Flip"

#### Scenario: Reduced motion
- **WHEN** a player who prefers reduced motion dials to Flip
- **THEN** the sizes stay the same and Flip has an outline

#### Scenario: Dial again after lifting
- **WHEN** a player slides to Flip, lifts their finger, then presses inside the ring and slides round to Rotate
- **THEN** Rotate has the focus and the centre reads "Rotate"

### Requirement: Acting from the ring
Releasing the finger SHALL leave the ring open with its focus. Tapping an action, or tapping the centre for the focused action, SHALL do it and leave the ring open with that action focused, except Select, Edit card and Clone card, which SHALL close it. Tapping outside the ring SHALL close it without acting. Full view SHALL stay open and show the card's new state.

#### Scenario: Slide, release, tap the centre
- **WHEN** a player slides to Flip, lifts their finger and taps the centre
- **THEN** the card turns over for everyone, the ring stays open on Flip, and full view shows the card's other side

#### Scenario: Rotate twice
- **WHEN** a player taps Rotate in the ring twice
- **THEN** the card has turned half a turn and the ring is still open

#### Scenario: Tap outside
- **WHEN** a player opens the ring, lifts their finger and taps outside it
- **THEN** the ring closes and nothing changes
