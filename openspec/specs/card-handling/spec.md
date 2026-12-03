# card-handling Specification

## Purpose
Makes previewing, selecting and moving cards on a touch screen fast and predictable, with one consistent gesture for moving cards everywhere: drag, hold over a target to open it, release to drop. The same gestures work with a mouse.

## Requirements

### Requirement: Tap to select
Tapping a card in a spread, column, free zone, the player's own hand, or another player's hand shown on that player's side of the table SHALL toggle its selection. A selection SHALL belong to one zone: tapping a card in another zone SHALL start a new selection there. Selected cards SHALL be highlighted. Tapping a pile SHALL open its actions instead (see table-play). Spectators SHALL NOT select cards.

#### Scenario: Select two cards
- **WHEN** a player taps two cards in their hand
- **THEN** both are highlighted and the toolbar reads "2 selected"

#### Scenario: Pick cards from another player's hand
- **WHEN** Alex, viewing Sam's side, taps two card backs in Sam's hand and pulls one up
- **THEN** both cards are carried and can be dropped anywhere

### Requirement: Scrub to preview
Sliding a finger sideways along a spread or a hand, or holding still on a card for a moment, SHALL show the card under the finger large in the loupe at the top of the screen, changing as the finger moves, with a light vibration at each new card where supported. Lifting the finger SHALL close the loupe.

#### Scenario: Preview a hand
- **WHEN** a player slides a finger along their hand
- **THEN** the loupe shows each card in turn and closes when the finger lifts

### Requirement: Paint selection
Once at least one card in a zone is selected, scrubbing in that zone SHALL paint the selection: a scrub that starts on an unselected card SHALL select every card it passes over, and one that starts on a selected card SHALL deselect them. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then scrubs from an unselected neighbour across four more
- **THEN** five cards are selected

### Requirement: Starting a drag
Pulling a card up out of a spread or hand (including out of a scrub), or moving a card in a pile, column or free zone, SHALL start a drag. When the card is part of the selection, the whole selection SHALL be dragged in zone order; otherwise only that card, or a pile's top card. A drawn copy of the top dragged card SHALL follow the finger with a count when several are carried, and the carried cards SHALL fade in their zone.

#### Scenario: Drag a selection
- **WHEN** a player has three cards selected and pulls one of them up
- **THEN** all three are carried and the drag shows 3

### Requirement: Hold to open a lens
While dragging, holding over a pile, spread, column or hand for about half a second SHALL open a lens under the finger: the zone's cards in a row (a pile bottom to top) that grow near the finger, with a marker showing where the cards will land as the finger slides, and the card under the finger shown large in the loupe as when scrubbing to view. Releasing on the lens SHALL drop the cards at the marker. Crossing empty table SHALL NOT close the lens; reaching another target SHALL.

#### Scenario: Put a card at the bottom of a pile
- **WHEN** a player holds a dragged card over the Discard pile until its lens opens, slides to the far left and releases
- **THEN** the card becomes the bottom card of Discard

#### Scenario: See the card at the drop spot
- **WHEN** a player slides along an open lens
- **THEN** the loupe shows the card under the finger, changing as the finger moves

### Requirement: Dropping without a lens
Releasing dragged cards over a zone without opening its lens SHALL drop them on top of a pile, at the end of a spread, column or hand, or, in a free zone, where the finger is. Releasing over a player chip SHALL give the cards to that player (see player-views). The target under the finger SHALL be highlighted, and opening a target SHALL give a light vibration where supported.

#### Scenario: Quick drop on a pile
- **WHEN** a player drags a card over the Discard pile and releases at once
- **THEN** the card is the new top card of Discard

### Requirement: Cancelling a drag
Releasing dragged cards back on the zone they came from (outside a free zone), or anywhere that is not a target, SHALL cancel the drag and move nothing.

#### Scenario: Cancel
- **WHEN** a player drags a card and releases it over empty table
- **THEN** nothing moves

### Requirement: Reaching other areas while dragging
While dragging, the top-left and top-right corners of the table (over the area tabs) SHALL show Area map targets. Holding there SHALL open the area map full-screen; holding over an area in the map SHALL show that area, where the drag continues and can open and drop on its zones as usual.

#### Scenario: Move a card to another area
- **WHEN** a player drags a card from Main, holds in a top corner, holds over Characters in the map and releases over Heroes
- **THEN** the card is in Heroes in the Characters area

### Requirement: Scrolling while dragging
While dragging, holding near the top edge of the table (between the corners) or its bottom edge SHALL scroll a long area up or down.

#### Scenario: Reach a zone below the screen
- **WHEN** a player drags a card and holds it near the bottom edge
- **THEN** the area scrolls down until the finger moves away

### Requirement: Scrolling and swiping outside cards
A finger pressed outside the cards SHALL scroll the area vertically, and a sideways swipe outside the cards SHALL change areas (see table-areas).

#### Scenario: Scroll the table
- **WHEN** a player drags a finger upward on empty felt
- **THEN** the area scrolls and no card is touched

### Requirement: Selections follow the cards
When selected cards leave their zone, they SHALL drop out of the selection, and a successful move SHALL clear the selection.

#### Scenario: Another player takes a selected card
- **WHEN** a player has two cards selected in a shared spread and another player moves one of them away
- **THEN** the selection holds only the remaining card

### Requirement: Looking through a pile
Pressing a pile and sliding sideways SHALL fan the pile out as a row floating over the neighbouring zones, under the finger, the way the drop lens opens, without moving any zone: bottom card at the left and top card at the right, showing each card the player can see face up and the others as backs, with the card under the finger in the loupe. The fan SHALL stay open after the finger lifts, until the player taps outside it, taps its close button, or the pile is emptied.

#### Scenario: Look through the discard pile
- **WHEN** a player presses the Discard pile and slides along it, then lifts the finger
- **THEN** the pile's cards are shown as a row floating over the zones around it, each face-up card visible, it stays open, and no zone has moved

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
