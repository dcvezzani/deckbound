# card-info Specification

## Purpose

Lets any player read a card in full at the table: its artwork drawn large and every detail its deck's author gave it (description, properties and abilities), while never revealing anything about cards hidden from them.

## Requirements

### Requirement: Card info
A participant SHALL be able to open any card in full view. Full view SHALL show either the whole card, turned as on the table, as large as the screen allows, or a small thumbnail of it with its details: name, "Copy N of M", the deck it comes from when another loaded deck has a card of the same name, description, every property (key and value, lists joined by commas), abilities, and where it is (zone or whose hand, and face down when it is). A control SHALL switch between the two.

#### Scenario: Read a face-up card
- **WHEN** a player opens "Goblin #2 of 3" in full view and switches to details, where its author gave it a description, the properties cost 2 and type Monster, and one ability
- **THEN** the view shows a small Goblin thumbnail, "Goblin", "Copy 2 of 3", the description, cost 2, type Monster and the ability

#### Scenario: A turned card
- **WHEN** a player opens a card turned upside down on the table in full view
- **THEN** the whole card is shown upside down, and so is its thumbnail in details

### Requirement: Hidden cards reveal nothing
For a card whose face the participant cannot see, card info SHALL show only its back and non-identifying facts: the zone and its position in it (for example "Draw, card 7 of 40"), or whose hand it is in. It SHALL show no name, description, properties, abilities or copy number.

#### Scenario: A card in another player's hand
- **WHEN** a player opens card info on a card back in Sam's hand that they are not viewing with Show
- **THEN** the view shows the back and "In Sam's hand" and nothing else

### Requirement: Opening card info
Pressing and holding a card without moving SHALL open it in full view; sliding instead SHALL scrub (see card-handling). Full view SHALL also open by right-clicking a card with a mouse, with Info in the selection toolbar when exactly one card is selected, and with Top card info in a pile's actions. Opening full view SHALL leave the selection as it was.

#### Scenario: Press and hold
- **WHEN** a player presses an unselected card in their hand and holds still
- **THEN** full view opens for that card and the card is still unselected

#### Scenario: Double tap
- **WHEN** a player double-taps a card in their hand
- **THEN** full view does not open (a double tap flips the card; see card-handling)

### Requirement: Full-screen card
In full view, swiping left or right SHALL show the previous or next card of the same zone, in the zone's order, staying in full view and in the same mode. Cards the player cannot see SHALL appear as backs with only their position. A close button SHALL leave full view.

#### Scenario: Look through a hand
- **WHEN** a player opens the second card of their hand in full view and swipes left
- **THEN** full view shows the third card of the hand

#### Scenario: Look closely at artwork
- **WHEN** a player opens a card in full view in Card mode
- **THEN** the card fills the screen

### Requirement: Deck reference
From the Info panel, a participant SHALL be able to browse every card definition of each deck loaded on the table, with its artwork, number of copies, description, properties and abilities, without learning where any copy is. They SHALL be able to clone a table deck to their library from there.

#### Scenario: Browse the reference
- **WHEN** a player opens Decks & card reference and taps a card
- **THEN** its details are shown and no location on the table is given

### Requirement: The full view mode is remembered
The mode a player last used in full view (whole card or details) SHALL be the one full view opens in next time, on that device.

#### Scenario: Details first next time
- **WHEN** a player switches full view to details, closes it, and later opens another card in full view
- **THEN** it opens showing the thumbnail and details

### Requirement: Jog through cards in full view
While a finger drags sideways in full view, the card shown SHALL change while the finger is still down: one card for about every 40 px of travel, the next card when dragging left and the previous card when dragging right, with a light vibration per step where supported. Stepping SHALL stop at the zone's first and last cards. A drag that has already stepped SHALL NOT add another step when the finger lifts.

#### Scenario: Slow drag through a hand
- **WHEN** a player opens the first card of a 10-card hand in full view and slowly drags about 160 px to the left without lifting
- **THEN** full view shows the fifth card before the finger lifts, and still the fifth card after it lifts

#### Scenario: Stop at the end
- **WHEN** a player drags far to the left on the second-to-last card of a zone
- **THEN** full view stops on the last card

### Requirement: Momentum after a fast flick
When the finger lifts from a fast sideways drag in full view, the cards SHALL keep stepping in the same direction, slowing down until they stop. Momentum SHALL stop at the zone's first or last card, or when the player touches the screen, and that touch SHALL NOT also count as a tap. A light, quick swipe SHALL still step exactly one card.

#### Scenario: Flick through a pile
- **WHEN** a player flicks hard to the left on the first card of a 52-card pile in full view
- **THEN** full view keeps moving through several cards after the finger lifts, each step a little later than the last, then stops

#### Scenario: Touch stops the momentum
- **WHEN** a player touches the screen while full view is still moving after a flick
- **THEN** it stops on the card showing, without stepping again

### Requirement: Tap the sides to step
In Card mode, tapping the left third of full view SHALL show the previous card and tapping the right third SHALL show the next card; tapping the middle third SHALL select or deselect the card shown (see Selecting in full view). Details mode SHALL have no tap zones. Taps and drags that start within 16 px of the screen's left or right edge SHALL be ignored.

#### Scenario: Tap right for the next card
- **WHEN** a player in Card mode taps the right third of full view showing the third card of a hand
- **THEN** full view shows the fourth card

#### Scenario: Reading details
- **WHEN** a player in Details mode taps the description text on the right side of the screen
- **THEN** full view stays on the same card

### Requirement: Full view and the table stay in step
When full view moves to another card of a spread, a hand or an open pile's fan, the table's row SHALL rest on that card as if a scrub had lifted on it: in focus and magnified with its neighbours. Leaving full view SHALL show the row resting on the last card shown. Cards magnified on the table SHALL never show through full view, sheets or the loupe.

#### Scenario: Leave full view where it was left
- **WHEN** a player opens the first card of their hand in full view, moves to the fifth card and closes full view
- **THEN** the hand rests on the fifth card, magnified as after a scrub

#### Scenario: Nothing shows through
- **WHEN** a player opens full view from a card that is magnified in their hand
- **THEN** no card from the table appears over full view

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

### Requirement: Full view shares the table's selection
Selecting in full view SHALL change the same selection as tapping on the table: only cards the player may select, and a card from another zone SHALL be added to the selection rather than starting a new one. When full view closes, the selection toolbar SHALL show the selection.

#### Scenario: Close and act on the selection
- **WHEN** a player selects two cards of their hand in full view and closes it
- **THEN** the selection toolbar shows "2 selected" and those two cards are outlined in the hand

#### Scenario: Another zone adds
- **WHEN** a player with two cards of their hand selected opens a card of the Table spread in full view and presses Select
- **THEN** all three cards are selected, and full view shows "3 selected"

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

### Requirement: A ring of card actions on Select
In full view, pressing the Select button and sliding SHALL open a ring of the shown card's actions, raised so its lowest action sits clear above the button and the finger, and fits on screen. It SHALL offer, each only when it applies: Select, Flip, Rotate (an eighth turn, 45° clockwise), Point, Show (one's own hidden card, to everyone), Peek (a face-down card), Edit card and Clone card (one's private card). A tap without sliding SHALL still toggle the selection. Select SHALL show a dotted ring.

#### Scenario: Tap still selects
- **WHEN** a player taps Select in full view
- **THEN** the card is selected and no ring opens

#### Scenario: Only what applies
- **WHEN** a player opens the ring on a face-up card on the Table
- **THEN** it offers Select, Flip, Rotate and Point, and no Show or Peek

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

### Requirement: Hide a shown card from the ring
On a card in one's own hand that one is showing, the ring SHALL offer Hide in place of Show, and choosing it SHALL stop showing the card to everyone.

#### Scenario: Show, then Hide
- **WHEN** Dave shows a card from his hand with the ring and opens the ring again
- **THEN** it offers Hide instead of Show, and choosing it stops Sam seeing the card's face

### Requirement: Action rings stay whole on screen
A ring opened by pressing and sliding (full view's Select, Info's Leave table) SHALL keep its whole background disc and every action on screen.

#### Scenario: A ring near the edge
- **WHEN** a ring opens from a button near the left edge of a phone screen
- **THEN** its background disc is not cut off at the edge

### Requirement: The dial button follows its ring
A dial button's label and tap action SHALL be its current action: at first its own (Select in full view, Leave table in Info). While its ring is open the current action SHALL follow the focused action, tapping an action SHALL make it current, and closing the ring by tapping outside SHALL keep it. Opening the ring SHALL focus the current action. The current action SHALL last until full view or the panel closes. In full view, a card that does not offer the current action SHALL show Select instead.

#### Scenario: Dial to Flip, then tap the button
- **WHEN** a player in full view slides to Flip, lifts their finger and taps outside the ring
- **THEN** the button reads "Flip", and tapping it turns the card over

#### Scenario: Step to another card
- **WHEN** the button reads "Flip" and the player swipes to the next card
- **THEN** the button still reads "Flip"

#### Scenario: An action the card does not offer
- **WHEN** the button reads "Peek" and the player swipes to a face-up card
- **THEN** the button reads "Select" for that card

#### Scenario: Reopen full view
- **WHEN** the button reads "Flip" and the player closes full view and opens it again
- **THEN** the button reads "Select"
