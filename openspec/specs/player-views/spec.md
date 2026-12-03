# player-views Specification

## Purpose
Puts everything about a player on their chip at the top of the table: who is playing, how many cards each holds, whose turn it is, and a way to see the table from any player's side. It also covers the hand docked at the bottom of the screen.

## Requirements

### Requirement: Player chips
The table SHALL show one chip per seated player along the top, in seat order, each with the player's name and color, their hand's card count, "(you)" on the viewer's own chip, a turn marker in turn-based mode, a mark while someone is viewing their hand, "shared phone" while they are a guest or a phone's host and someone else is holding that phone, and "away" while they are otherwise disconnected. The chips SHALL scroll sideways when they do not fit.

#### Scenario: Counts and turn
- **WHEN** Sally holds 5 cards and it is Sally's turn in turn-based mode
- **THEN** Sally's chip shows 5 and a turn marker

#### Scenario: A guest not holding the phone
- **WHEN** Sam is a guest on Dave's phone and Dave is holding it
- **THEN** every participant sees "shared phone" on Sam's chip, not "away"

### Requirement: Seeing the table from another player's side
Tapping another player's chip SHALL show the table from that player's side: the shared zones, that player's copies of the per-player zones, and their hand as card backs with a Show button (see show). Their chip SHALL be outlined as the one being viewed. Tapping one's own chip, or Back to your view, SHALL return to one's own side. Spectators SHALL start on the first occupied seat's side.

#### Scenario: Look at Sally's side
- **WHEN** Dave taps Sally's chip
- **THEN** Dave sees Sally's hand as card backs with Show, and Sally's per-player zones in place of his own

### Requirement: Who is looking at whose side
The client SHALL tell the server whose side the player is looking at, and the server SHALL share that live with the table. It SHALL NOT be saved.

#### Scenario: Presence is live
- **WHEN** Dave starts viewing Sally's side and later returns to his own
- **THEN** the table's live presence shows Dave on Sally's side and then on no other side

### Requirement: Docked hand
A seated player's own hand SHALL stay docked at the bottom of the screen, in every area and while viewing another player's side, so cards can always be dragged from it. Its header SHALL name whose side is being viewed and offer Back to your view, and SHALL name anyone viewing the hand with Show. Spectators SHALL have no docked hand and SHALL be told that hands stay hidden.

#### Scenario: Drag from my hand while on Sally's side
- **WHEN** Dave is viewing Sally's side
- **THEN** his own hand is still at the bottom, labelled "Your hand (viewing Sally)", and its cards can be dragged

### Requirement: Giving a card through a chip
Dropping dragged cards on another player's chip SHALL move them into that player's hand.

#### Scenario: Pass a card
- **WHEN** Alex drags a card from his hand and releases it over Sam's chip
- **THEN** the card is in Sam's hand and Sam's chip count goes up by one

### Requirement: Dropping into another player's hand
While a player views another player's side of the table, that player's hand row SHALL be a drop target: releasing dragged cards on it SHALL add them at the end of the hand, and holding over it SHALL open the lens to choose their position.

#### Scenario: Give a card from my hand into Sally's hand
- **WHEN** Dave, viewing Sally's side, drags a card from his docked hand and releases it on Sally's hand row
- **THEN** the card is the last card in Sally's hand

### Requirement: Player menu
Holding a player's chip SHALL open that player's menu, in either mode. It SHALL offer, as they apply: seeing that player's side (or returning to one's own), showing their hand (see show), making it their turn in turn-based mode (with a confirmation) or I'm done on one's own chip during one's turn, and, on a phone shared with that person, switching the phone to them (one's own chip offers choosing who is playing). Spectators SHALL see only the viewing options.

#### Scenario: Open Sally's menu
- **WHEN** Dave holds Sally's chip in a turn-based game
- **THEN** a menu titled Sally offers See Sally's side, Show Sally's hand and Make it Sally's turn

#### Scenario: Switch from the chip
- **WHEN** Sally is a guest on Dave's phone and Dave holds Sally's chip and chooses Switch the phone to Sally
- **THEN** the phone shows "Pass the phone to Sally" and Sally's view appears when she taps
