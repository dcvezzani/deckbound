# card-info Specification

## Purpose

Lets any player read a card in full at the table: its artwork drawn large and every detail its deck's author gave it (description, properties and abilities), while never revealing anything about cards hidden from them.

## Requirements

### Requirement: Card info
A participant SHALL be able to open any card in full view. Full view SHALL show either the whole card, upright, as large as the screen allows, or a small thumbnail of it with its details: name, "Copy N of M", the deck it comes from when another loaded deck has a card of the same name, description, every property (key and value, lists joined by commas), abilities, and where it is (zone or whose hand, and face down when it is). A control SHALL switch between the two.

#### Scenario: Read a face-up card
- **WHEN** a player opens "Goblin #2 of 3" in full view and switches to details, where its author gave it a description, the properties cost 2 and type Monster, and one ability
- **THEN** the view shows a small Goblin thumbnail, "Goblin", "Copy 2 of 3", the description, cost 2, type Monster and the ability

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
