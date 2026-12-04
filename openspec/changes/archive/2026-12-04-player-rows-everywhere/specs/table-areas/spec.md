## MODIFIED Requirements

### Requirement: Every player's copies together
Every-player zones that follow each other in an area SHALL be shown together, by player: one row per seat in seat order, each row marked with that player's color and name and showing their hand count, and holding that player's copy of each of those zones, in area order, as compact columns. Each column SHALL be its own zone for dropping and handling, and seats that join later SHALL get a row. A single every-player zone SHALL be shown the same way.

#### Scenario: Everyone's Bank
- **WHEN** an area shows every player's copy of Bank at a table with Dave, Sally and Fred
- **THEN** the area has rows for Dave, Sally and Fred in seat order, each with their Bank, and a card dropped on Sally's Bank lands in Sally's Bank

#### Scenario: The whole table at a glance
- **WHEN** an area shows every player's copies of P1 to P7 in a row
- **THEN** each player has one row with their P1 to P7 side by side as compact columns

### Requirement: Telling players' zones apart
A copy of a per-player zone SHALL be shown in its player's row, which carries that player's color as a strip along its side and the player's name, so the zone itself is titled with its own name only ("Bank").

#### Scenario: A pinned copy
- **WHEN** an area shows Sally's copy of Bank
- **THEN** it appears in a row marked with Sally's name and color, titled "Bank", whoever's side is being viewed

## ADDED Requirements

### Requirement: Every per-player zone shows by player
Per-player zones that follow each other in an area SHALL be shown as player rows whichever copies form they use. The viewed player's copies SHALL form a row for the player whose side is shown, which changes when another player's side is shown. A pinned copy SHALL join its player's row; a run with several players SHALL show one row per player in seat order. A single per-player zone SHALL also be shown as a player row. Shared zones SHALL split a run.

#### Scenario: One player's tableau in one row
- **WHEN** an area shows the viewed player's copies of P1 to P7 and Dave's side is shown
- **THEN** the area has one row marked Dave with his P1 to P7 side by side as compact columns

#### Scenario: Another player's side
- **WHEN** a player taps Joe's chip in that area
- **THEN** the row shows Joe's name, color and P1 to P7

#### Scenario: A lone zone
- **WHEN** an area shows only the viewed player's copy of Tricks
- **THEN** it appears as a player row holding Tricks

#### Scenario: A shared zone splits the run
- **WHEN** an area shows Dave's P1, then the shared Stock, then Dave's P2
- **THEN** P1 and P2 appear in two separate Dave rows with Stock between them
