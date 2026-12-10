## ADDED Requirements

### Requirement: Text zones
A zone MAY have the Text layout. A text zone SHALL show its text, up to 500 characters of plain text with line breaks kept, large and centred and shrunk to fit the zone. Cards SHALL NOT be moved into a text zone. A text zone MAY be one per player, each player's copy holding its own text, and SHALL support width, new row and compact like other zones.

#### Scenario: A reminder on the table
- **WHEN** a player adds a Text zone named Conditions with the text "Dark Arts active"
- **THEN** every player sees "Dark Arts active" in the Conditions zone

#### Scenario: Cards cannot be dropped on it
- **WHEN** a player drops a card on a text zone
- **THEN** the card goes back where it came from

#### Scenario: One per player
- **WHEN** a Text zone Status is one per player and Sam's copy says "Stunned"
- **THEN** Dave viewing Sam's side sees "Stunned" in Status, and his own copy is unchanged

### Requirement: Editing a text zone
Any seated player SHALL be able to edit any text zone, including another player's copy, by pressing and holding it (or tapping it while it is empty) to open a text box and saving. Editing SHALL be allowed whatever the turn rule. Spectators SHALL NOT edit text zones.

#### Scenario: Kim edits Sam's status
- **WHEN** Kim, viewing Sam's side, holds Sam's Status zone, writes "Free" and saves
- **THEN** everyone sees "Free" in Sam's Status

#### Scenario: Not during a spectator's visit
- **WHEN** a spectator holds a text zone
- **THEN** no editor opens

### Requirement: Text changes are visible
When a player changes a text zone, every other player who can see the zone SHALL see its border glow briefly in the editor's color with the editor's name, and the table log SHALL record the change with the new text.

#### Scenario: Conditions change
- **WHEN** Sam changes Conditions to "No healing this round"
- **THEN** Dave sees Conditions glow in Sam's color with "Sam", and the log reads "Sam changed Conditions: No healing this round"
