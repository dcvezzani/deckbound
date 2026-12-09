## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Seeing the table from another player's side
Tapping another player's chip SHALL show the table from that player's side: the shared zones and that player's copies of the per-player zones on the board, laid out as on one's own side, and their hand as card backs with a Show button in the dock (see Hand focus in the dock). Their chip SHALL be outlined as the one being viewed. Tapping one's own chip, or Back to your view, SHALL return to one's own side. Spectators SHALL start on the first occupied seat's side.

#### Scenario: Look at Sally's side
- **WHEN** Dave taps Sally's chip
- **THEN** Dave sees Sally's hand as card backs with Show in the dock, Sally's per-player zones in place of his own, and no hand on the board

### Requirement: Docked hand
A seated player's own hand SHALL stay docked at the bottom of the screen, in every area and while viewing another player's side, so cards can always be dragged from it. While viewing another side, the viewed player's pane SHALL name them and offer Back to your view; the dock SHALL name anyone viewing the player's hand with Show. Collapsing the dock SHALL fold every pane. Spectators SHALL see only the viewed player's pane and be told that hands stay hidden.

#### Scenario: Drag from my hand while on Sally's side
- **WHEN** Dave is viewing Sally's side
- **THEN** his own hand is still at the bottom, beside Sally's, and its cards can be dragged

#### Scenario: A spectator's dock
- **WHEN** a spectator views Sally's side
- **THEN** the dock shows only Sally's hand as card backs, full width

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
