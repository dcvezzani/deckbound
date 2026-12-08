## MODIFIED Requirements

### Requirement: Card info
A participant SHALL be able to open any card in full view. Full view SHALL show either the whole card, turned as on the table, as large as the screen allows, or a small thumbnail of it with its details: name, "Copy N of M", the deck it comes from when another loaded deck has a card of the same name, description, every property (key and value, lists joined by commas), abilities, and where it is (zone or whose hand, and face down when it is). A control SHALL switch between the two.

#### Scenario: Read a face-up card
- **WHEN** a player opens "Goblin #2 of 3" in full view and switches to details, where its author gave it a description, the properties cost 2 and type Monster, and one ability
- **THEN** the view shows a small Goblin thumbnail, "Goblin", "Copy 2 of 3", the description, cost 2, type Monster and the ability

#### Scenario: A turned card
- **WHEN** a player opens a card turned upside down on the table in full view
- **THEN** the whole card is shown upside down, and so is its thumbnail in details
