## ADDED Requirements

### Requirement: Vertical swipes in full view
In full view, for a card from any zone, a swipe up in Card mode SHALL show Details; a swipe down in Details SHALL return to Card, and in Card SHALL close full view. During a swipe down the card SHALL follow the finger and fade, and spring back if released too early. When Details text scrolls, a vertical drag on it SHALL scroll it, and a swipe down returns to Card only from the top. The up and down arrow keys SHALL do the same as the swipes.

#### Scenario: Swipe up for details, down to go back
- **WHEN** a player in Card mode swipes up on full view, then swipes down
- **THEN** full view shows Details after the first swipe and Card after the second, and stays open

#### Scenario: Swipe down in Card mode to close
- **WHEN** a player in Card mode swipes down about 100 px on full view and lets go
- **THEN** full view closes

#### Scenario: A short swipe down springs back
- **WHEN** a player drags down about 30 px slowly and lets go
- **THEN** full view stays open and the card returns to its place

#### Scenario: Long details scroll first
- **WHEN** a player in Details mode with text that scrolls, scrolled halfway, drags down on the text
- **THEN** the text scrolls up and full view stays open; once at the top, a swipe down returns to Card

#### Scenario: A column steps sideways
- **WHEN** a player opens the second card of a 5-card column in full view and swipes left
- **THEN** full view shows the third card, and tapping the right third shows the fourth

## MODIFIED Requirements

### Requirement: Selecting in full view
Full view SHALL have a Select button beside the previous and next buttons, in both modes, that adds the card shown to the selection or removes it and shows as pressed while it is selected. In Card mode a tap on the middle third SHALL do the same. Navigation gestures SHALL NOT change the selection. A selected card SHALL show the selection outline and a check mark, with the number selected shown.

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

## REMOVED Requirements

### Requirement: A column moves vertically in full view
**Reason**: Full view uses the same gestures for every zone; up and down now switch modes and close.
**Migration**: Columns step sideways in full view like rows (drag, flick, left and right thirds, left and right arrow keys).
