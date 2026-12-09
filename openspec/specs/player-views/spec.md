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
Tapping another player's chip SHALL show the table from that player's side: the shared zones and that player's copies of the per-player zones on the board, laid out as on one's own side, and their hand as card backs with a Show button in the dock (see Hand focus in the dock). Their chip SHALL be outlined as the one being viewed. Tapping one's own chip, or Back to your view, SHALL return to one's own side. Spectators SHALL start on the first occupied seat's side.

#### Scenario: Look at Sally's side
- **WHEN** Dave taps Sally's chip
- **THEN** Dave sees Sally's hand as card backs with Show in the dock, Sally's per-player zones in place of his own, and no hand on the board

### Requirement: Who is looking at whose side
The client SHALL tell the server whose side the player is looking at, and the server SHALL share that live with the table. It SHALL NOT be saved.

#### Scenario: Presence is live
- **WHEN** Dave starts viewing Sally's side and later returns to his own
- **THEN** the table's live presence shows Dave on Sally's side and then on no other side

### Requirement: Docked hand
A seated player's own hand SHALL stay docked at the bottom of the screen, in every area and while viewing another player's side, so cards can always be dragged from it. While viewing another side, the viewed player's pane SHALL name them and offer Back to your view; the dock SHALL name anyone viewing the player's hand with Show. Collapsing the dock SHALL fold every pane. Spectators SHALL see only the viewed player's pane and be told that hands stay hidden.

#### Scenario: Drag from my hand while on Sally's side
- **WHEN** Dave is viewing Sally's side
- **THEN** his own hand is still at the bottom, beside Sally's, and its cards can be dragged

#### Scenario: A spectator's dock
- **WHEN** a spectator views Sally's side
- **THEN** the dock shows only Sally's hand as card backs, full width

### Requirement: Giving a card through a chip
Dropping dragged cards on another player's chip SHALL move them into that player's hand.

#### Scenario: Pass a card
- **WHEN** Alex drags a card from his hand and releases it over Sam's chip
- **THEN** the card is in Sam's hand and Sam's chip count goes up by one

### Requirement: Dropping into another player's hand
While a player views another player's side, both hand panes in the dock SHALL be drop targets. Releasing dragged cards on a pane SHALL add them at the end of that hand. Holding over the narrow pane SHALL focus it, and holding over the focused pane SHALL open the lens to choose their position. Selected cards SHALL move together.

#### Scenario: Give a card from my hand into Sally's hand
- **WHEN** Dave, viewing Sally's side, drags a card from his hand pane and releases it on Sally's pane
- **THEN** the card is the last card in Sally's hand

#### Scenario: Hold to choose the place
- **WHEN** Dave drags a card from the board and holds it over his narrow pane, then keeps holding
- **THEN** his pane widens, and then the lens opens on his hand to choose the position

#### Scenario: Take a card back into my narrow pane
- **WHEN** Dave drags a card from the board and releases it on his narrow hand pane
- **THEN** the card is the last card in his hand

### Requirement: Player menu
Holding a player's chip SHALL open that player's menu, in either mode. It SHALL offer, as they apply: seeing that player's side (or returning to one's own), showing their hand (see show), making it their turn in turn-based mode (with a confirmation) or I'm done on one's own chip during one's turn, and, on a phone shared with that person, switching the phone to them (one's own chip offers choosing who is playing). Spectators SHALL see only the viewing options.

#### Scenario: Open Sally's menu
- **WHEN** Dave holds Sally's chip in a turn-based game
- **THEN** a menu titled Sally offers See Sally's side, Show Sally's hand and Make it Sally's turn

#### Scenario: Switch from the chip
- **WHEN** Sally is a guest on Dave's phone and Dave holds Sally's chip and chooses Switch the phone to Sally
- **THEN** the phone shows "Pass the phone to Sally" and Sally's view appears when she taps

### Requirement: Hand focus in the dock
While a player views another player's side, the dock SHALL show two hand panes: the viewed player's on the left and the player's own on the right. The focused pane SHALL take most of the width, starting with the viewed player's. Tapping a pane, or carrying cards over it briefly, SHALL focus it; the panes SHALL change width in place without swapping sides. A pane too narrow for its cards SHALL overlap them, down to a stack with a count.

#### Scenario: Viewing Sally's side
- **WHEN** Dave taps Sally's chip
- **THEN** the dock shows Sally's hand on the left taking most of the width and Dave's hand narrow on the right

#### Scenario: Focus my own hand in place
- **WHEN** Dave, viewing Sally's side, taps his narrow hand pane
- **THEN** his pane widens and Sally's narrows, with Sally's still on the left

#### Scenario: Back to one pane
- **WHEN** Dave presses Back to your view
- **THEN** the dock shows only his own hand, full width
