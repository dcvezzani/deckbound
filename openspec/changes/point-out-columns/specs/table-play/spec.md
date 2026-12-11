## MODIFIED Requirements

### Requirement: Point out a zone
A seated player SHALL be able to point out a whole zone with Point out in the zone's menu: a pile's action sheet, or for other zones a small menu opened by tapping the zone's header outside Edit mode. For a column in an overlapped group, whose header's first tap brings it to the front, the menu SHALL open when the header of the column already in front is tapped. Everyone who can see the zone SHALL see its border pulse in the pointer's color with their name.

#### Scenario: Look at Discard
- **WHEN** Dave opens Discard's action sheet and taps Point out
- **THEN** Sam sees Discard's border pulse in Dave's color with "Dave"

#### Scenario: An overlapped column
- **WHEN** Dave taps P3's header in his overlapped P1–P7, which brings P3 to the front, then taps it again and chooses Point out
- **THEN** Sam sees Dave's P3 pulse with "Dave"
