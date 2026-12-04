## MODIFIED Requirements

### Requirement: Full-screen card
In full view, swiping left or right SHALL show the previous or next card of the same zone, in the zone's order, staying in full view and in the same mode. Cards the player cannot see SHALL appear as backs with only their position. A close button SHALL leave full view.

#### Scenario: Look through a hand
- **WHEN** a player opens the second card of their hand in full view and swipes left
- **THEN** full view shows the third card of the hand

#### Scenario: Look closely at artwork
- **WHEN** a player opens a card in full view in Card mode
- **THEN** the card fills the screen

## ADDED Requirements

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
In Card mode, tapping the left third of full view SHALL show the previous card and tapping the right third SHALL show the next card; tapping the middle third SHALL do nothing. Details mode SHALL have no tap zones. Taps and drags that start within 16 px of the screen's left or right edge SHALL be ignored.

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
