## ADDED Requirements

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
