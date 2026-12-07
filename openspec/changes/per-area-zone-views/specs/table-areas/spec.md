## ADDED Requirements

### Requirement: Showing per-player zones as zones
For each per-player zone an area shows, the area SHALL offer Show as: By player (the default, shown in player rows) or As zones, which takes precedence over showing by player: each shown copy is drawn as an ordinary zone in area order with its own Kind, Overlap, Compact and Start a new row. The choice SHALL belong to the area, set while editing it, and SHALL be kept when the zone moves to another area.

#### Scenario: Different views of the same zones
- **WHEN** Main shows the viewed player's P1 to P7 As zones, set to overlap, and Public shows every player's P1 to P7 By player
- **THEN** Main draws Dave's P1 to P7 as one overlapped group titled P1 to P7, and Public shows one row per player

#### Scenario: Every copy as zones
- **WHEN** an area shows every player's Bank As zones at a table with Dave and Sally
- **THEN** it draws two zones, "Dave's Bank" and "Sally's Bank", in seat order

#### Scenario: Change it for one area only
- **WHEN** the editor of Main opens P1's edit sheet and sets "In Main: Show as" to By player
- **THEN** Main shows P1 in a player row and other areas are unchanged

#### Scenario: Carried by a move
- **WHEN** zones shown As zones in Main are moved to Tableau
- **THEN** Tableau shows them As zones

#### Scenario: Existing tables
- **WHEN** a table made before this change is opened
- **THEN** every area shows its per-player zones By player
