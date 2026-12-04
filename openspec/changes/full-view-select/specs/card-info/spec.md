## MODIFIED Requirements

### Requirement: Tap the sides to step
In Card mode, tapping the left third of full view SHALL show the previous card and tapping the right third SHALL show the next card; tapping the middle third SHALL select or deselect the card shown (see Selecting in full view). Details mode SHALL have no tap zones. Taps and drags that start within 16 px of the screen's left or right edge SHALL be ignored.

#### Scenario: Tap right for the next card
- **WHEN** a player in Card mode taps the right third of full view showing the third card of a hand
- **THEN** full view shows the fourth card

#### Scenario: Reading details
- **WHEN** a player in Details mode taps the description text on the right side of the screen
- **THEN** full view stays on the same card

## ADDED Requirements

### Requirement: Selecting in full view
Full view SHALL have a Select button beside the previous and next buttons, in both modes, that adds the card shown to the selection or removes it and shows as pressed while it is selected. In Card mode a tap on the middle third (the middle band for a column) SHALL do the same. Navigation gestures SHALL NOT change the selection. A selected card SHALL show the selection outline and a check mark, with the number selected shown.

#### Scenario: Pick cards while looking
- **WHEN** a player opens the first card of their hand in full view, presses Select, presses next twice and presses Select again
- **THEN** the first and third cards of the hand are selected and full view shows "2 selected"

#### Scenario: Tap the middle to select
- **WHEN** a player in Card mode taps the middle of full view showing the fourth card of a hand, then taps it again
- **THEN** the fourth card is selected after the first tap and not selected after the second

#### Scenario: Navigation does not select
- **WHEN** a player in full view drags through several cards, flicks, and taps the left and right thirds
- **THEN** the selection does not change

#### Scenario: Select in Details mode
- **WHEN** a player in Details mode presses Select
- **THEN** the card is selected, and tapping the description does not change that

### Requirement: Full view uses the table's selection
Selecting in full view SHALL change the same selection as tapping on the table: cards from one zone at a time, only cards the player may select there, and selecting in a zone other than the selection's SHALL start a new selection. When full view closes, the selection toolbar SHALL show the selection.

#### Scenario: Close and act on the selection
- **WHEN** a player selects two cards of their hand in full view and closes it
- **THEN** the selection toolbar shows "2 selected" and those two cards are outlined in the hand

#### Scenario: Another zone starts over
- **WHEN** a player with two cards of their hand selected opens a card of the Table spread in full view and presses Select
- **THEN** only that Table card is selected
