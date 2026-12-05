## ADDED Requirements

### Requirement: Setups carry the hand view
Saving a table as a setup SHALL record the table's default hand view. Applying a setup SHALL set the table's default hand view from the setup, and to Open when the setup has none; players' own hand view choices SHALL stay.

#### Scenario: Solitaire starts collapsed
- **WHEN** the host saves a table whose hand view is Collapse when empty as the setup "Klondike", and later another host applies "Klondike" to a new table
- **THEN** the new table's default hand view is Collapse when empty

#### Scenario: An older setup
- **WHEN** the host applies a setup saved before setups carried a hand view, on a table whose default is Collapsed
- **THEN** the table's default hand view becomes Open
