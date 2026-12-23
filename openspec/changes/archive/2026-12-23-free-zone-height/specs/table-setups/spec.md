## ADDED Requirements

### Requirement: Setups carry free-zone heights
A setup SHALL record a free zone's set height and whether it is locked, the setup editor SHALL offer Lock height for free zones, and applying the setup SHALL create the zone with that height and lock. Changing a zone's layout away from Free SHALL drop both.

#### Scenario: A locked pyramid
- **WHEN** the host saves a table whose Pyramid zone is locked at a set height and applies the setup to another table
- **THEN** that table's Pyramid has the same height and is locked
