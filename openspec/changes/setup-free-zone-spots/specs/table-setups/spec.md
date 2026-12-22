## ADDED Requirements

### Requirement: Setups carry free-zone layouts
Saving a table as a setup SHALL record where each card sits in every free zone, in stacking order (for a per-seat free zone, one copy's layout for every copy). Applying the setup SHALL place the cards dealt into a free zone on those spots in order, keeping their overlaps. Cards beyond the recorded spots, and free zones with none recorded, SHALL fan out from the last spot (or the zone's default spot) rather than pile up on one spot.

#### Scenario: A pyramid comes back
- **WHEN** the host lays out 28 cards as a pyramid in a free zone, saves the table as a setup, and applies it to another table
- **THEN** the 28 cards dealt there sit in the same pyramid, overlapping the same way

#### Scenario: More cards than spots
- **WHEN** a setup's free zone recorded 3 spots and applying it deals 5 cards there
- **THEN** the first 3 cards take the spots and the other 2 fan out from the third

#### Scenario: No spots recorded
- **WHEN** a setup made before this change deals 4 cards into a free zone
- **THEN** the 4 cards fan out from the default spot instead of stacking on one spot
