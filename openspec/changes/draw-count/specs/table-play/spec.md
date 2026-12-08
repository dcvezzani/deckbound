## ADDED Requirements

### Requirement: Draw count
A pile's Draw action SHALL draw a count shown on the button ("Draw 2"): a tap draws that many from the top into the player's hand (fewer if the pile runs out). Holding the button SHALL open a picker (1 to 20, and Use table default) that sets the count without drawing. A picked count SHALL be remembered on the device per table and per player; otherwise the table's Default draw count (host, in Table settings) SHALL apply, or 1.

#### Scenario: Draw the count
- **WHEN** Sam's draw count is 2 and Sam taps Draw 2 on a pile of 74
- **THEN** two cards from the top are in Sam's hand and the pile holds 72

#### Scenario: Set the count by holding
- **WHEN** Sam holds Draw 1 and picks 3
- **THEN** the button reads Draw 3 and nothing is drawn

#### Scenario: Remembered per table and player
- **WHEN** Sam set 3 at Dave's Table and Dave plays on the same phone, and Sam later opens a new table
- **THEN** Dave's button reads the table default, Sam's reads 3 at Dave's Table, and Sam's reads the new table's default there

#### Scenario: Table default
- **WHEN** the host sets Default draw count to 2 and Lee has never picked a count
- **THEN** Lee's button reads Draw 2

#### Scenario: Back to the default
- **WHEN** Sam, with 3 picked, chooses Use table default (2)
- **THEN** Sam's button reads Draw 2 and follows later changes to the default
