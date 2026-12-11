## MODIFIED Requirements

### Requirement: A ring of card actions on Select
In full view, pressing the Select button and sliding SHALL open a ring of the shown card's actions, raised so its lowest action sits clear above the button and the finger, and fits on screen. It SHALL offer, each only when it applies: Select, Flip, Rotate (a quarter turn), Point, Show (one's own hidden card, to everyone), Peek (a face-down card), Edit card and Clone card (one's private card). A tap without sliding SHALL still toggle the selection. Select SHALL show a dotted ring.

#### Scenario: Tap still selects
- **WHEN** a player taps Select in full view
- **THEN** the card is selected and no ring opens

#### Scenario: Only what applies
- **WHEN** a player opens the ring on a face-up card on the Table
- **THEN** it offers Select, Flip, Rotate and Point, and no Show or Peek

## ADDED Requirements

### Requirement: Hide a shown card from the ring
On a card in one's own hand that one is showing, the ring SHALL offer Hide in place of Show, and choosing it SHALL stop showing the card to everyone.

#### Scenario: Show, then Hide
- **WHEN** Dave shows a card from his hand with the ring and opens the ring again
- **THEN** it offers Hide instead of Show, and choosing it stops Sam seeing the card's face
