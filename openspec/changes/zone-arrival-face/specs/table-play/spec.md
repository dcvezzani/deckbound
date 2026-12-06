## ADDED Requirements

### Requirement: Face on arrival setting
A zone other than a counter zone or a hand SHALL have a Face on arrival setting, Default, Face up or Face down, offered when adding or editing it, shared with everyone and saved with setups. With Default, cards SHALL arrive as today: played out of a hand face up, otherwise keeping their face. With Face up or Face down, every card placed in the zone SHALL turn that way. Flip and turning the zone over SHALL still work afterwards.

#### Scenario: A face-down zone takes a card from a hand
- **WHEN** a player drags a card from their hand onto a pile whose Face on arrival is Face down
- **THEN** the card lies face down on the pile and nobody sees its face

#### Scenario: A face-up zone turns a card over
- **WHEN** a player moves a face-down card from a column onto a spread whose Face on arrival is Face up
- **THEN** the card lies face up in the spread

#### Scenario: Default keeps today's behaviour
- **WHEN** a player moves a face-down card from one column to a Default column, and plays a card from their hand onto the same column
- **THEN** the first card stays face down and the played card is face up

#### Scenario: Flip still works
- **WHEN** a player flips a card in a zone whose Face on arrival is Face down
- **THEN** the card turns face up and stays so until it is moved

#### Scenario: Saved with setups
- **WHEN** the host sets Crib to Face down, saves the table as a setup and another host applies it
- **THEN** Crib on the new table turns arriving cards face down, and the setup's own dealt cards keep the faces it records
