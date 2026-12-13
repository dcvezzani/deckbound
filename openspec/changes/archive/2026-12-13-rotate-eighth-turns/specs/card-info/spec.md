## MODIFIED Requirements

### Requirement: A ring of card actions on Select
In full view, pressing the Select button and sliding SHALL open a ring of the shown card's actions, raised so its lowest action sits clear above the button and the finger, and fits on screen. It SHALL offer, each only when it applies: Select, Flip, Rotate (an eighth turn, 45° clockwise), Point, Show (one's own hidden card, to everyone), Peek (a face-down card), Edit card and Clone card (one's private card). A tap without sliding SHALL still toggle the selection. Select SHALL show a dotted ring.

#### Scenario: Tap still selects
- **WHEN** a player taps Select in full view
- **THEN** the card is selected and no ring opens

#### Scenario: Only what applies
- **WHEN** a player opens the ring on a face-up card on the Table
- **THEN** it offers Select, Flip, Rotate and Point, and no Show or Peek
