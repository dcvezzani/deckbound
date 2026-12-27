# card-handling Specification

## Purpose
Makes previewing, selecting and moving cards on a touch screen fast and predictable, with one consistent gesture for moving cards everywhere: drag, hold over a target to open it, release to drop. The same gestures work with a mouse.

## Requirements

### Requirement: Tap to select
Tapping a card in a spread, column, free zone, the player's own hand, or another player's hand shown on that player's side of the table SHALL toggle its selection. A selection MAY hold cards from several zones: tapping a card in another zone SHALL add it to the selection, and Clear SHALL empty it. Selected cards SHALL be highlighted. Tapping a pile SHALL open its actions instead (see table-play). Spectators SHALL NOT select cards.

#### Scenario: Select two cards
- **WHEN** a player taps two cards in their hand
- **THEN** both are highlighted and the toolbar reads "2 selected"

#### Scenario: Pick cards from another player's hand
- **WHEN** Alex, viewing Sam's side, taps two card backs in Sam's hand and pulls one up
- **THEN** both cards are carried and can be dropped anywhere

#### Scenario: Pick from several zones
- **WHEN** a player taps two cards in their hand, then a card in the Table spread
- **THEN** all three stay highlighted and the toolbar reads "3 selected in 2 zones"

### Requirement: Scrub to preview
Sliding a finger along a spread, a hand or a pile's fan SHALL show the card under the finger large in the loupe, changing as the finger moves, with a light vibration at each new card where supported. Lifting the finger SHALL close the loupe. Pressing and holding still on a card SHALL open full view instead (see card-info).

#### Scenario: Preview a hand
- **WHEN** a player slides a finger along their hand
- **THEN** the loupe shows each card in turn and closes when the finger lifts

### Requirement: Paint selection
While cards in a zone are selected and the selection toolbar's Paint toggle is on (its default), a scrub in that zone that starts on a selected card SHALL select every card it passes over, and one that starts on an unselected card SHALL deselect every card it passes over. Tapping a selected card SHALL deselect it. While Paint is off, scrubbing SHALL only telescope and magnify, so a card can then be tapped. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then presses it and scrubs across four more
- **THEN** five cards are selected

#### Scenario: Look without painting
- **WHEN** a player with two cards selected turns Paint off, scrubs across a large spread and taps the card left in focus
- **THEN** only that card is added to the selection

#### Scenario: Paint from the selected card
- **WHEN** a player taps the 10th card of a 30-card hand, then presses that card and slides across the next three
- **THEN** four cards are selected

#### Scenario: Erase from an unselected card
- **WHEN** a player with the 3rd, 4th and 5th cards of a hand selected starts a scrub on the 2nd card and slides across the 3rd and 4th
- **THEN** only the 5th card is still selected

### Requirement: Starting a drag
Pulling a card up out of a spread or hand (including out of a scrub), or moving a card in a pile, column or free zone, SHALL start a drag. When the card is part of the selection, every selected card SHALL be dragged, from every zone; otherwise only that card, or a pile's top card, and the selection SHALL stay. A drawn copy of the top dragged card SHALL follow the finger; when several are carried it SHALL show a count and the last carried card peeking behind it. Carried cards SHALL fade.

#### Scenario: Drag a selection
- **WHEN** a player has three cards selected and pulls one of them up
- **THEN** all three are carried and the drag shows 3

#### Scenario: Both ends of a carried run show
- **WHEN** a player pulls the Q out of a column holding K, Q, J and 10 (10 on top)
- **THEN** the drawn copy shows the 10 in front with the Q peeking up behind it, and a count of 3

#### Scenario: Gather from several zones
- **WHEN** a player has selected a card in each of columns P1, P2 and P3 and drags one of them onto the Foundation pile
- **THEN** all three cards move to Foundation in one move, and one Undo puts all three back

#### Scenario: Move one card without losing the picks
- **WHEN** a player with cards selected in two zones drags an unselected card to another zone
- **THEN** only that card moves and the selection is unchanged

### Requirement: Hold to open a lens
While dragging, holding for about half a second over a pile, spread, column or hand that holds cards besides the carried ones SHALL open a lens under the finger: those cards in a row (a pile bottom to top) that grow near the finger, with a marker where the cards will land. Only while the finger is on the row SHALL the card under it show large in the loupe. Releasing on the lens SHALL drop the cards at the marker. Crossing empty table SHALL NOT close the lens; reaching another target SHALL.

#### Scenario: Put a card at the bottom of a pile
- **WHEN** a player holds a dragged card over the Discard pile until its lens opens, slides to the far left and releases
- **THEN** the card becomes the bottom card of Discard

#### Scenario: See the card at the drop spot
- **WHEN** a player slides along an open lens
- **THEN** the loupe shows the card under the finger, changing as the finger moves

#### Scenario: Leaving the lens clears the view
- **WHEN** a player carrying cards slides off an open lens onto empty table, and then on to another zone
- **THEN** the loupe hides as the finger leaves the lens row, stays hidden after the lens closes, and the zones it covered are visible

#### Scenario: No lens over an empty zone
- **WHEN** a player holds a dragged card over an empty spread for a second and releases
- **THEN** no lens opens, the spread stays highlighted while the finger is over it, and the card becomes its only card

### Requirement: Dropping without a lens
Releasing dragged cards over a zone without opening its lens SHALL drop them on top of a pile, at the end of a spread, column or hand, or, in a free zone, at the landing spot its drop preview shows. Releasing over a player chip SHALL give the cards to that player (see player-views). The target under the finger SHALL be highlighted, and opening a target SHALL give a light vibration where supported.

#### Scenario: Quick drop on a pile
- **WHEN** a player drags a card over the Discard pile and releases at once
- **THEN** the card is the new top card of Discard

#### Scenario: A free zone takes the card where it is drawn
- **WHEN** a player carries a card over a free zone and releases
- **THEN** the card lands where its dashed outline was shown

### Requirement: Cancelling a drag
Releasing dragged cards back on the zone they came from (outside a free zone), or anywhere that is not a target, SHALL cancel the drag and move nothing.

#### Scenario: Cancel
- **WHEN** a player drags a card and releases it over empty table
- **THEN** nothing moves

### Requirement: Reaching other areas while dragging
While dragging, the area tabs SHALL be targets: holding over an area tab SHALL show that area, where the drag continues and can open and drop on its zones as usual, and holding over the Map tab SHALL open the area map full-screen, where holding over an area SHALL show that area in the same way. The hovered tab SHALL be highlighted. Holding over the tab of the area already shown SHALL do nothing. After the drop the player SHALL stay in the area they reached.

#### Scenario: Move a card to another area
- **WHEN** a player drags a card from Main, holds over the Characters tab and releases over Heroes
- **THEN** the card is in Heroes in the Characters area, and the player sees Characters

#### Scenario: Through the map
- **WHEN** a player drags a card, holds over the Map tab, holds over Characters in the map and releases over Heroes
- **THEN** the card is in Heroes in the Characters area

### Requirement: Scrolling while dragging
While dragging, holding near the top edge of the table (outside the area tabs and any Area map corner) or its bottom edge SHALL scroll a long area up or down.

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
Sliding a finger up or down along a column SHALL preview its cards in the loupe and, once a card in the column is selected, paint the selection, as scrubbing does along a row. A press SHALL scrub only when its first movement is clearly up or down; a slanting first movement SHALL start a drag from the pressed card. Pulling sideways out of a scrub SHALL drag from the card scrubbed to before the finger left the column's line.

#### Scenario: Select three cards in a column
- **WHEN** a player taps one card in a column and slides down across the next two
- **THEN** three cards are selected

#### Scenario: A slanting pull carries the run
- **WHEN** a column holds K, Q, J and 10 (10 on top) and a player presses the Q and pulls down and sideways in one slanting movement onto a zone below
- **THEN** Q, J and 10 move together

#### Scenario: Scrub, then pull
- **WHEN** a player slides straight down a column from its second card to its third and then pulls sideways
- **THEN** the drag carries the third card and the cards on top of it

### Requirement: Moving a column run
Dragging a card in a column that is not selected SHALL carry that card and every card cascaded on top of it, in order. Dragging a selected card SHALL carry the selection.

#### Scenario: Move a solitaire run
- **WHEN** a column holds K, Q, J and 10 (10 on top) and a player pulls the Q sideways onto another column
- **THEN** Q, J and 10 move together, in that order, and K stays

### Requirement: Telescoping focus
While scrubbing a spread, a hand or a pile's fan, the cards SHALL NOT move; only magnification follows the finger. When the finger lifts, the row SHALL stay exactly as it was just before: the last card scrubbed (the focus) and its neighbours stay magnified and in place until a press outside the zone, so they can be tapped precisely.

#### Scenario: Tap a neighbour in a big spread
- **WHEN** a player scrubs a 40-card spread, lifts on the 20th card and taps the 21st
- **THEN** the 21st card, still magnified beside the 20th, is the one selected

#### Scenario: Smooth while scrubbing
- **WHEN** a player slides a finger back and forth along a 52-card fan
- **THEN** no card changes position, and the card under the finger is always the one shown large

#### Scenario: At rest as on release
- **WHEN** a player lifts the finger after scrubbing a hand
- **THEN** every card keeps the position and magnification it had just before the finger lifted

### Requirement: The large card avoids the scrubbed cards
The large card view shown while scrubbing SHALL be placed on whichever side of the scrubbed cards (above or below) has more room, shrinking to fit that room, so that it never covers the cards being scrubbed.

#### Scenario: A fan near the top
- **WHEN** a player scrubs a pile's fan that opened near the top of the screen
- **THEN** the large card appears below the fan and every card of the fan stays visible

### Requirement: Double tap flips
A double tap on a pile SHALL flip its top card. A double tap on any other card SHALL flip that card where the player may flip it, and SHALL leave the selection as it was.

#### Scenario: Flip the top of the draw pile
- **WHEN** a player double-taps a face-down draw pile
- **THEN** its top card turns face up for everyone

### Requirement: The lens starts at the default drop spot
When a lens opens, its marker SHALL start where a drop without a lens would land: the top of a pile or the end of a spread, column or hand, with that end of the row placed under the finger where the screen allows. Releasing before the finger moves SHALL drop the cards there. A pile SHALL NOT remember a drop point from an earlier scrub, fan or lens.

#### Scenario: Release as soon as the lens opens
- **WHEN** a player holds a dragged card over the Stock pile until its lens opens and releases without moving
- **THEN** the card becomes the top card of Stock

#### Scenario: An earlier scrub is forgotten
- **WHEN** a player scrubs the Stock pile's fan to its middle card, taps outside it, then drags a card from their hand, holds it over Stock until its lens opens and releases without moving
- **THEN** the card becomes the top card of Stock

#### Scenario: Add to the end of a spread
- **WHEN** a player holds a dragged card over a spread until its lens opens and releases without moving
- **THEN** the card becomes the last card of the spread

#### Scenario: Near the screen edge
- **WHEN** a player holds a dragged card over a pile at the right edge of the screen until its lens opens and releases without moving
- **THEN** the card becomes the top card of the pile

### Requirement: Columns rest and follow full view like rows
After scrubbing a column, the column SHALL stay exactly as it was just before the finger lifted: the last card scrubbed and its neighbours stay magnified and in place until a press outside the column. When full view shows a card of a column, the column SHALL rest on that card in the same way, so leaving full view finds the column resting on the last card shown.

#### Scenario: A column at rest as on release
- **WHEN** a player slides down a 10-card column and lifts on the sixth card
- **THEN** the sixth card and its neighbours keep the magnification they had just before the finger lifted

#### Scenario: Leave full view on a column card
- **WHEN** a player opens the second card of a column in full view, moves to the fourth card and closes full view
- **THEN** the column rests on its fourth card, magnified as after a scrub

#### Scenario: A press elsewhere clears it
- **WHEN** a player presses outside a resting column
- **THEN** the column's cards return to normal size

### Requirement: Where gathered cards land
When cards from several zones are dropped together, they SHALL be placed grouped by source zone, in the order the player first selected from each zone, each group in its zone's order. Cards played out of a hand onto the table SHALL turn face up; the other cards SHALL keep their face.

#### Scenario: Grouped in picking order
- **WHEN** a player selects two cards of the Table spread, then one card of their hand, and drops them on an empty spread
- **THEN** the spread shows the two Table cards in their order followed by the hand card, face up

### Requirement: Scrubbing overlapped columns
A press on an overlapped group's headers or empty space SHALL scrub until lift, only looking. Along the headers or sideways it SHALL pick the column under it and raise it, without magnifying. Sliding down SHALL scrub that column's cards as any column scrub, the column in front; back up or sideways picks again. On lift it SHALL stay on top of both neighbours, magnified around the card lifted on only after scrubbing cards. Headers SHALL never be covered.

#### Scenario: Pick a column along the headers
- **WHEN** a player presses P1's header of seven overlapping columns and slides along the headers to P5
- **THEN** P5's header is marked, P5 rises above both neighbours without magnifying its cards, the loupe shows its top card, and no selection changes

#### Scenario: Lift on the headers
- **WHEN** a player slides along the headers to P5 and lifts there
- **THEN** P5 stays on top of both neighbours, not magnified, until a press outside it

#### Scenario: Lift over the headers after scrubbing cards
- **WHEN** a player slides down P6's cards, back up and lifts over P6's header
- **THEN** P6 stays on top, no longer magnified, as after a lift on the headers

#### Scenario: Columns to the right sit lower
- **WHEN** P5 rests in front
- **THEN** P4 sits above P3 and so on leftwards, and P6 sits above P7, each column to the right below the one to its left, as cards around a spread's card in focus

#### Scenario: Scrub down the picked column
- **WHEN** the player then slides down P5's cards to its third card
- **THEN** P5 stays in front of its neighbours and its cards now magnify around the finger and the loupe follows, as in any column scrub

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

### Requirement: Dropping in place
A column, spread or hand SHALL use In place or Lens dropping: its Drop spot setting, or with Default the player's own default on their device (In place or Lens). Piles SHALL always use the lens. In place, holding about half a second over the zone with cards besides the carried ones SHALL show a caret in the zone itself at its default drop spot, then follow the finger, with nearby cards magnified and the card at the caret large. Releasing SHALL drop the cards at the caret.

#### Scenario: Drop into the middle of a column
- **WHEN** a player whose default is In place holds a dragged card over P4 until the caret appears, slides up between its second and third cards and releases
- **THEN** the card becomes the third card of P4, and no lens opened

#### Scenario: Release at once after the hold
- **WHEN** a player holds a dragged card over a spread set to In place until the caret appears and releases without moving
- **THEN** the card becomes the last card of the spread

#### Scenario: Piles keep the lens
- **WHEN** a player whose default is In place holds a dragged card over the Stock pile
- **THEN** the pile's lens opens as before

#### Scenario: The zone setting wins
- **WHEN** a player whose default is In place holds a dragged card over a column whose Drop spot is Lens
- **THEN** the column's lens opens

#### Scenario: Overlapped and collapsed
- **WHEN** a player holds a dragged card in place over an overlapped column, and later over their collapsed hand
- **THEN** the column rises above its neighbours while its caret shows, and the hand opens and shows its caret along the row

### Requirement: Drag edges cover the header
While dragging, the top edge that scrolls the board up SHALL cover the header's top line and, when shown, the tab row outside the tabs; the player chips SHALL stay drop targets. No Area map corners SHALL show while the area tabs are shown. With the players and areas folded away, one Area map corner SHALL show at the right end of the header line. The top edge and the bottom edge SHALL be shown whether or not the players and areas are folded away.

#### Scenario: Reach a zone above with the header folded
- **WHEN** a player with the players and areas folded away drags a card from P2 and holds it over the middle of the table's title row
- **THEN** the board scrolls up until the finger moves away, and the card can be dropped on S1

#### Scenario: Area map with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it at the right end of the header
- **THEN** the area map opens

#### Scenario: No corners over the controls
- **WHEN** a player with the players and areas shown drags a card
- **THEN** no Area map labels cover the back button, the settings button or the tabs

#### Scenario: Scroll down with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it near the bottom edge of a long area
- **THEN** the area scrolls down

#### Scenario: Chips stay drop targets
- **WHEN** a player with the players and areas shown drags a card onto another player's chip
- **THEN** that player gets the card

### Requirement: Zone face wins over drop faces
When cards are dropped or moved into a zone whose Face on arrival is Face up or Face down (see table-play), the zone's face SHALL apply to every card, including cards played out of a hand and cards dropped together from several zones, and for every way of moving them: a quick drop, the lens, in place, the Move sheet, or a move within the zone.

#### Scenario: Several zones into a face-down zone
- **WHEN** a player drops a selection of a hand card and a face-up column card onto a zone whose Face on arrival is Face down
- **THEN** both cards lie face down there

### Requirement: Turning carried cards over
While carrying cards from any zone, a Turn over button SHALL show; tapping it with a second finger (or pressing F with a keyboard) SHALL turn the carried cards over for this move, and again turn them back. It SHALL reset with each drag. Without a zone's Face on arrival, cards turned over SHALL land the other way up from the default (played out of a hand: face up; otherwise as they were).

#### Scenario: Play a card face down out of a hand
- **WHEN** a player drags a card from their hand, taps Turn over with a second finger and drops it on a Default column
- **THEN** the card lies face down there, and nobody saw its face

#### Scenario: Turn a stock card over onto a Default zone
- **WHEN** a player drags the face-down top card of the Stock, taps Turn over and drops it on a Default discard pile
- **THEN** the card lies face up on the discard pile

#### Scenario: The zone still wins
- **WHEN** a player turns a carried card over and drops it on a zone whose Face on arrival is Face down
- **THEN** the card lies face down

#### Scenario: Reset with each drag
- **WHEN** a player turns a carried card over, drops it, and drags another card from their hand to a Default zone
- **THEN** the second card lands face up

### Requirement: Landing face shown while carrying
While carrying cards, the carried card under the finger SHALL show how it will land in the zone it is over: its back when it will land face down, its face when it will land face up and the player can see it, and its back marked Face up when it will land face up but the player cannot see it yet. Over no zone it SHALL show how it would land in a Default zone.

#### Scenario: The ghost changes over a face-down zone
- **WHEN** a player carries a card from their hand over a Default spread and then over a pile whose Face on arrival is Face down
- **THEN** the carried card shows its face over the spread and its back over the pile

### Requirement: Cards keep their turn everywhere
A card turned on the table SHALL be drawn with that turn wherever the table session shows it: its zone, a hand, the lens, a pile's fan, the drag ghost, the loupe and full view. Where the turn makes the card wider than its box (a quarter or eighth turn), the loupe and full view SHALL scale it down to fit rather than crop it.

#### Scenario: Scrub an upside-down card
- **WHEN** a player scrubs along a column whose card is turned upside down
- **THEN** the loupe shows that card upside down

#### Scenario: A sideways card in the loupe
- **WHEN** a player scrubs a card turned a quarter turn
- **THEN** the loupe shows it sideways, whole, within the loupe's box

### Requirement: Free zone landing spot and preview
Over a free zone, carried cards SHALL land where the carried card is drawn, moved only as far as needed to sit inside the zone's width and below its top (the zone grows downwards to fit). Cards carried together out of one free zone SHALL keep their arrangement; others SHALL cascade from the lead card. While carrying over a free zone, a dashed outline SHALL show each card's landing spot.

#### Scenario: Near the edge
- **WHEN** a player carries a card over a free zone with the carried card hanging past its right edge
- **THEN** the outline sits against the right edge inside the zone, and the card lands there

#### Scenario: Several cards
- **WHEN** a player carries three cards from different zones over a free zone
- **THEN** three outlines show the cascade, and the cards land on them

#### Scenario: A block keeps its shape
- **WHEN** Dave selects a row of three cards in Pyramid and drags them lower in Pyramid
- **THEN** the outlines show the same row, and the cards land as that row

#### Scenario: Below the bottom
- **WHEN** a player carries a card past the bottom of a free zone
- **THEN** the outline sits below the old bottom, and the zone grows to hold the card

### Requirement: Snapping in free zones
With snapping to cards on, a landing spot within about 8px of lining up with another card in the zone (edges or centers in line, or edges touching) SHALL snap to it, and a guide line SHALL show the line it snapped to. With snapping to the grid on, landing spots SHALL snap to a grid of half a card's width and height, shown as faint dots while carrying over the zone; snapping to a card SHALL win when both apply.

#### Scenario: Lining up with a card
- **WHEN** snapping to cards is on and a player carries a card so its top is 5px below another card's top
- **THEN** the outline jumps level with that card, a guide line shows, and the card lands level

#### Scenario: Grid
- **WHEN** a zone snaps to cards and grid and a player carries a card where no card is near
- **THEN** grid dots show and the outline sits on the nearest grid point

### Requirement: Align tools
With one or more selected cards all in one free zone, the selection bar SHALL offer Align, opening a panel with Align to (Each other or Zone) and Top, Middle, Bottom, Left, Center, Right, Space across and Space down. With Each other (two or more cards), Top, Bottom, Left and Right SHALL move cards to the outermost card, Middle and Center to the midpoint of their spread; the Space tools keep the end cards and even the gaps. Each use SHALL be one action and log entry.

#### Scenario: Align top
- **WHEN** Dave selects three cards in Pyramid at different heights and chooses Align, then Top
- **THEN** all three share the highest card's top, keep their left positions, and the log says Dave aligned 3 cards in Pyramid

#### Scenario: Space across
- **WHEN** Dave selects four cards spread unevenly side to side and chooses Space across
- **THEN** the leftmost and rightmost stay put and the middle two move so the four are evenly spaced

#### Scenario: Not offered across zones
- **WHEN** the selection holds cards from a free zone and a spread
- **THEN** the selection bar offers no Align

### Requirement: Aligning a selection to the zone
With Align to set to Zone, Top, Middle, Bottom, Left, Center and Right SHALL move the selected cards as one block, keeping their places relative to each other, to that edge or the middle of the zone. Space across and Space down SHALL be unavailable with Zone.

#### Scenario: Centre a row
- **WHEN** Dave selects a row of three cards near Pyramid's left edge, sets Align to Zone and chooses Center
- **THEN** the row sits in the middle of Pyramid side to side, its cards the same distance apart as before

### Requirement: Moving a selection step by step
The Align panel SHALL offer up, down, left and right arrows that move the selected cards together by 1px, or by one grid step when the zone snaps to the grid, kept inside the zone's width and below its top. Holding an arrow SHALL repeat. Back-to-back moves by the same player in the same zone SHALL share one log entry and one Undo.

#### Scenario: Nudge right
- **WHEN** Dave selects two cards in Pyramid and taps the right arrow three times
- **THEN** both cards are 3px further right, the log shows one entry, and Undo puts them back where they started

#### Scenario: Grid steps
- **WHEN** Pyramid snaps to cards and grid and Dave taps the down arrow
- **THEN** the selected cards move down by half a card's height

### Requirement: Layering selected cards
The Align panel SHALL offer Bring to front, Level with top, Level with bottom and Send to back. Each SHALL make the selected cards one layer, with no other card between them in the stacking order and their order among themselves kept: over every other card in the zone, at the highest selected card's level, at the lowest selected card's level, or under every other card. Each use SHALL be one action with one log entry.

#### Scenario: Bring to front
- **WHEN** a card in Pyramid lies partly under another and Dave selects it and chooses Bring to front
- **THEN** it is drawn on top of the other card for every player

#### Scenario: Level with top
- **WHEN** Pyramid's cards stack X, A, Y, B, Z, C, W from bottom to top and Dave selects A, B and C and chooses Level with top
- **THEN** they stack X, Y, Z, A, B, C, W

#### Scenario: Level with bottom
- **WHEN** the same cards stack X, A, Y, B, Z, C, W and Dave chooses Level with bottom
- **THEN** they stack X, A, B, C, Y, Z, W

### Requirement: No lift in free zones
Selected cards in a free zone SHALL be drawn where they lie, marked by the selection outline, without the lift selected cards get in other layouts.

#### Scenario: Placing exactly
- **WHEN** Dave selects a card in Pyramid
- **THEN** it keeps its place on screen and shows the gold outline

### Requirement: The Align panel shows the cards under it
The Align panel SHALL be slightly see-through, so the cards under it can be made out. While any of its buttons is pressed or held, and for about a second after, the rest of the panel SHALL fade almost away so the cards it moves can be watched; the pressed button SHALL stay solid. Turning a snap switch SHALL not fade it. Its buttons SHALL be styled like the selection bar's, and Align to SHALL be a two-part toggle.

#### Scenario: Watching a move
- **WHEN** Dave holds Move right in the Align panel over his selected cards
- **THEN** the panel fades except the arrow under his finger, he sees the cards slide right, and the panel returns about a second after he lets go

#### Scenario: Readable at rest
- **WHEN** Dave opens Align
- **THEN** its dark buttons and labels are readable, Align to shows Each other and Zone side by side, and the cards under the panel show faintly

### Requirement: The dragged card is see-through over a free zone
While the finger is over a free zone, the dragged card, with any card peeking behind it and the count of carried cards, SHALL be drawn see-through (about half opacity) without its shadow, so the cards and the landing outline beneath show through. Over anything else it SHALL be drawn solid.

#### Scenario: Placing in a pyramid
- **WHEN** Dave carries a card over Pyramid, a free zone
- **THEN** the carried card is see-through and the cards and dashed outline under it show

#### Scenario: Solid elsewhere
- **WHEN** Dave carries the card on from Pyramid over the Discard pile
- **THEN** the carried card is drawn solid with its shadow again

### Requirement: Free zone height
An unlocked free zone SHALL show players who can edit zones a handle on its bottom edge; dragging it sets the zone's height, never below what fits its cards, and cards placed lower still grow the zone. Double-tapping the handle SHALL return it to fitting its cards. A Lock height switch SHALL freeze the zone at its current height: no handle, no growing or shrinking, and placing or moving cards stops at the bottom edge. Each resize, lock and unlock SHALL be one undoable log entry.

#### Scenario: Making room
- **WHEN** Dave drags the handle of the empty Pyramid zone down
- **THEN** Pyramid grows as he drags, keeps that height when he lets go, and the log says Dave resized Pyramid

#### Scenario: Not shorter than its cards
- **WHEN** Dave drags Pyramid's handle up past its lowest card
- **THEN** the zone stops shrinking at the height that fits that card

#### Scenario: Back to fit
- **WHEN** Dave double-taps Pyramid's handle
- **THEN** Pyramid returns to the height that fits its cards

#### Scenario: Locked edge
- **WHEN** Pyramid's height is locked and Dave carries a card below its bottom edge
- **THEN** the landing outline stops at the edge, the card lands there, and Pyramid keeps its height without a handle

#### Scenario: Unlocking
- **WHEN** Dave turns Lock height off
- **THEN** the handle returns and the zone again grows for cards placed lower

### Requirement: Card positions in free zones
The editor of a free zone SHALL be able to record its cards' current spots as its card positions and to clear them, each one undoable log entry. Positions SHALL stay when the cards leave. Each open position (no card on it) SHALL show as a faint outline while the zone's area is being edited, or while the player carries cards over that zone, and SHALL otherwise be hidden. Changing the zone away from Free SHALL drop its positions.

#### Scenario: Recording a pyramid
- **WHEN** Dave lays out 28 cards as a pyramid in Pyramid and chooses Use current spots as card positions
- **THEN** Pyramid has 28 card positions and the log says Dave set 28 card positions in Pyramid

#### Scenario: Outlines after clearing the cards
- **WHEN** Pyramid has card positions, its cards are moved back to the Stock, and Dave taps Edit
- **THEN** Pyramid shows a faint outline at each of its 28 positions

#### Scenario: Hidden during play
- **WHEN** Pyramid has 28 positions and 7 cards on them, and nobody is carrying cards over it
- **THEN** Dave sees the 7 cards and no outlines

#### Scenario: Shown while carrying
- **WHEN** Dave carries a card from the Stock over Pyramid
- **THEN** the 21 open positions show as outlines until he drops the card or carries it out of Pyramid

#### Scenario: Another zone
- **WHEN** Dave carries a card over the Discard pile
- **THEN** Pyramid shows no outlines

### Requirement: Snapping to card positions
With Snap to card positions on (the default for a zone with positions), a carried card whose landing spot comes within about a third of a card of a position SHALL land exactly on it, even on a card already there, the landing outline showing it first. Carried cards SHALL go one to a position: the lead to the nearest, each next card to the next position in the recorded order, the rest fanning out from the last. With no position near, the zone's Snap SHALL apply.

#### Scenario: Landing on a position
- **WHEN** Dave carries a card over Pyramid and its landing spot comes near the top position
- **THEN** the landing outline jumps to that position and the card lands exactly there

#### Scenario: Stacking on a position
- **WHEN** the top position holds a card and Dave carries one more card near it
- **THEN** the card lands exactly on that position, on top of the card already there

#### Scenario: A group fills positions in order
- **WHEN** Dave carries three cards and drops them near the second position
- **THEN** one card lands on each of the second, third and fourth positions, in the recorded order

#### Scenario: More cards than positions
- **WHEN** Dave drops five cards near the second-to-last position
- **THEN** one card lands on each of the last two positions and the other three fan out from the last

#### Scenario: Switched off
- **WHEN** Snap to card positions is off for Pyramid
- **THEN** carried cards land by the zone's Snap setting, ignoring the positions

### Requirement: Saving a zone's settings keeps its cards in place
Saving a zone's settings without changing its kind SHALL leave every card where it is, including each card's spot in a free zone. Only a change of kind SHALL clear the cards' spots.

#### Scenario: Locking the height
- **WHEN** Dave turns on Lock height for Pyramid, a free zone with three cards laid out, and saves
- **THEN** the three cards stay exactly where they were

#### Scenario: Changing the kind
- **WHEN** Dave changes Pyramid from Free to Spread
- **THEN** its cards are laid out as a spread

### Requirement: Moving the selection to a zone
While a player has cards selected, the actions sheet of a pile, spread, column or free zone SHALL offer Move N selected cards here, except on a zone that holds every selected card and for spectators. Choosing it SHALL move every selected card there as one move, placed and turned as a drop of the same cards on that zone would be, with one log entry and one Undo step, then clear the selection and leave the player where they are.

#### Scenario: Sharing out to a column further down
- **WHEN** Dave selects the 8 and 9 of diamonds in Captured, scrolls down, taps P4's name and chooses Move 2 selected cards here in its sheet
- **THEN** both cards are at the end of P4 in that order, Captured no longer holds them, the selection is clear and Dave still sees P4

#### Scenario: A pile in another area
- **WHEN** Dave selects a card in his hand and one in Captured, taps the Tableau tab, taps the Heroes pile and chooses Move 2 selected cards here
- **THEN** both cards are on top of Heroes, and Dave sees Tableau

#### Scenario: Not where the cards already are
- **WHEN** Dave selects two cards in Captured and taps Captured's name
- **THEN** its sheet offers Point out and no Move selected cards here

#### Scenario: One Undo
- **WHEN** Dave moves two selected cards from two zones to P4 this way and taps Undo
- **THEN** both cards are back where they were

### Requirement: A hint for moving the selection
The first time a player selects cards on a browser, a hint above the selection toolbar SHALL say "Tap a zone's name to move them there". It SHALL close with its × button or when the player first moves a selection to a zone from its actions, and SHALL NOT show again on that browser.

#### Scenario: Shown once
- **WHEN** Dave selects a card for the first time, closes the hint, clears the selection and selects another card
- **THEN** the hint showed the first time and not the second
