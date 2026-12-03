# card-info Specification

## Purpose

Lets any player read a card in full at the table: its artwork drawn large and every detail its deck's author gave it (description, properties and abilities), while never revealing anything about cards hidden from them.

## Requirements

### Requirement: Card info
A participant SHALL be able to open card info for any card. For a card whose face they can see, it SHALL show the card drawn large and upright, its name, "Copy N of M", the deck it comes from when another loaded deck has a card of the same name, its description, every property (key and value, lists joined by commas), its abilities, and where it is (zone, or whose hand, and face down when it is).

#### Scenario: Read a face-up card
- **WHEN** a player opens card info on the face-up card "Goblin #2 of 3", whose author gave it a description, the properties cost 2 and type Monster, and one ability
- **THEN** the view shows the large card, "Goblin", "Copy 2 of 3", the description, cost 2, type Monster and the ability

### Requirement: Hidden cards reveal nothing
For a card whose face the participant cannot see, card info SHALL show only its back and non-identifying facts: the zone and its position in it (for example "Draw, card 7 of 40"), or whose hand it is in. It SHALL show no name, description, properties, abilities or copy number.

#### Scenario: A card in another player's hand
- **WHEN** a player opens card info on a card back in Sam's hand that they are not viewing with Show
- **THEN** the view shows the back and "In Sam's hand" and nothing else

### Requirement: Opening card info
Card info SHALL open by double-tapping a card, by right-clicking it with a mouse, with Info in the selection toolbar when exactly one card is selected, and with Top card info in a pile's actions. A double tap SHALL leave the card's selection as it was before the double tap.

#### Scenario: Double tap
- **WHEN** a player double-taps an unselected card in their hand
- **THEN** card info opens for it and the card is still unselected

### Requirement: Full-screen card
Tapping the large card in card info SHALL show the card as large as the screen allows, and tapping again SHALL return to card info.

#### Scenario: Look closely at artwork
- **WHEN** a player taps the card in card info
- **THEN** the card fills the screen, and a second tap returns to the details

### Requirement: Deck reference
From the Info panel, a participant SHALL be able to browse every card definition of each deck loaded on the table, with its artwork, number of copies, description, properties and abilities, without learning where any copy is. They SHALL be able to clone a table deck to their library from there.

#### Scenario: Browse the reference
- **WHEN** a player opens Decks & card reference and taps a card
- **THEN** its details are shown and no location on the table is given
