## ADDED Requirements

### Requirement: Moving zones far
While editing an area, holding or right-clicking an earlier or later arrow, on a zone or on the zone selection bar, SHALL open a menu that moves those zones to the first or last place, or halfway there. Halfway SHALL cover half the remaining places, rounded up, so it always moves at least one. A tap SHALL still move one place. Move to… SHALL also offer the halfway moves. Each move SHALL be one action with one Undo step.

#### Scenario: Halfway to first
- **WHEN** the editor holds ← on the last of 9 zones and taps Halfway to first four times
- **THEN** the zone is 5th, then 3rd, then 2nd, then 1st

#### Scenario: Last
- **WHEN** the editor holds → on the 2nd of 9 zones and taps Last
- **THEN** the zone is 9th and the menu closes

#### Scenario: Several zones
- **WHEN** the editor selects the last two of 10 zones, holds ← on the bar and taps Halfway to first
- **THEN** the two are 5th and 6th, in the same order

#### Scenario: Nothing further
- **WHEN** a zone is already first
- **THEN** its ← arrow is disabled and opens no menu

#### Scenario: A tap is unchanged
- **WHEN** the editor taps → on a zone
- **THEN** it moves one place later and no menu opens

### Requirement: Moved zones stay in view
After the editor moves zones with an arrow or its menu, the page SHALL scroll, when needed, so that the moved zone, or the first of several, is in view. Other players' pages SHALL NOT be scrolled to it: they keep showing what those players were looking at.

#### Scenario: Sent to the start
- **WHEN** the editor sends a zone from the bottom of a long area to the first place
- **THEN** their page scrolls up to show it, and Sam, looking at other zones, still sees those
