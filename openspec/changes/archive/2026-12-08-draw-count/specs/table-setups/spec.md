## ADDED Requirements

### Requirement: Setups carry the default draw count
Saving a table as a setup SHALL record its Default draw count, and the setup editor SHALL offer it. Applying a setup SHALL set the table's Default draw count from the setup, and to 1 when the setup has none; players' own draw counts SHALL stay.

#### Scenario: Monopoly Deal draws two
- **WHEN** the host saves a table whose Default draw count is 2 as "Monopoly Deal", and another host applies it to a new table
- **THEN** the new table's Default draw count is 2

#### Scenario: An older setup
- **WHEN** the host applies a setup saved before setups carried a draw count, on a table whose default is 3
- **THEN** the table's Default draw count becomes 1
