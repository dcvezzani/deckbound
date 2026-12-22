## ADDED Requirements

### Requirement: Snap setting
A free zone SHALL have a Snap setting, Default, Off, Cards or Cards and grid, offered when adding or editing it, shared with everyone and saved with setups. Default SHALL follow each player's own Snap to cards (on unless changed) and Snap to grid (off unless changed) switches, remembered on their device and offered in the Align panel and in Settings.

#### Scenario: A setup snaps to the grid
- **WHEN** the host sets Pyramid's Snap to Cards and grid and saves the table as a setup, and another host applies it
- **THEN** Pyramid on the new table snaps to cards and the grid for every player

#### Scenario: Default follows the player
- **WHEN** Pyramid's Snap is Default, Dave turns Snap to grid on, and Kim leaves hers off
- **THEN** Dave's drops in Pyramid snap to the grid and Kim's do not
