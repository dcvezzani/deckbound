## ADDED Requirements

### Requirement: Moving several zones together
While editing an area, tapping a zone's header SHALL select or deselect it, and with zones selected a bar SHALL offer: earlier and later, moving them one place as a group in their order (zones not next to each other first gathered at the first pick, or the last for later); Move to the start, the end, or before a chosen zone; and Move to another area, joining its end. Each SHALL be one action with one Undo step.

#### Scenario: Step a group
- **WHEN** the editor of Main selects P2 and P3 in Stock, P1, P2, P3 and taps earlier
- **THEN** Main shows Stock, P2, P3, P1

#### Scenario: Gather scattered picks
- **WHEN** the editor selects P1 and P3 in P1, P2, P3, P4 and taps later
- **THEN** Main shows P2, P1, P3, P4

#### Scenario: Move before a zone
- **WHEN** the editor selects P5, P6 and P7 and chooses Move to, before P1
- **THEN** P5, P6 and P7 come just before P1 in that order

#### Scenario: Move to another area
- **WHEN** the editor selects P1 to P7 in Main and chooses Move to Tableau
- **THEN** P1 to P7 are at the end of Tableau in order and no longer in Main

#### Scenario: Another editor holds the destination
- **WHEN** Sam is editing Tableau and Alex, editing Main, moves zones to Tableau
- **THEN** Alex is told "Sam is editing Tableau" and nothing moves

#### Scenario: One Undo
- **WHEN** the editor moves three selected zones to the end and taps Undo
- **THEN** all three return to where they were
