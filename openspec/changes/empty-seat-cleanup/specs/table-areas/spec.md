## ADDED Requirements

### Requirement: Empty seats have no row
In player-by-player areas, a seat with no player and no cards in any of its zones SHALL have no row. Its row SHALL return as soon as a player sits there or cards arrive in one of its zones.

#### Scenario: Bill's empty seat
- **WHEN** Bill was removed and his seat holds no cards, at a table with two seats
- **THEN** the Public area shows only Dave's row
