## ADDED Requirements

### Requirement: Every zone opens an actions sheet
Tapping a pile, or the header of any other zone outside Edit mode, SHALL open that zone's actions sheet; no zone SHALL open a small menu over the cards. For a column in an overlapped group, whose header's first tap brings it to the front, the sheet SHALL open when the header of the column already in front is tapped. A player's own hand header SHALL NOT open one. Spectators SHALL get a sheet only for a pile, offering Top card info.

#### Scenario: A spread's sheet
- **WHEN** Dave taps Captured's name
- **THEN** a sheet titled "Captured · 7" opens from the bottom with Point out, Select all, Gather all cards here, All face up, All face down and Shuffle, and no Draw, Deal or Turn over

#### Scenario: An overlapped column
- **WHEN** Dave taps P3's header in his overlapped P1–P7, which brings P3 to the front, then taps it again
- **THEN** P3's actions sheet opens

### Requirement: Actions by kind of zone
Every zone's sheet SHALL offer Point out. Piles, spreads, columns and free zones SHALL also offer Show (when holding cards the player cannot see), Select all, Gather all cards here (and per deck with two or more decks), All face up and All face down; piles, spreads and columns SHALL offer Shuffle. Only piles SHALL offer Draw, Deal, Turn over, Flip top card and Top card info. Counter and text zones SHALL offer only Point out.

#### Scenario: A free zone
- **WHEN** Dave opens the Pyramid free zone's sheet
- **THEN** it offers Select all and All face up, and no Shuffle

#### Scenario: Select all from a column
- **WHEN** Dave opens P2's sheet and chooses Select all
- **THEN** every card in P2 is added to his selection and the sheet closes

#### Scenario: A text zone
- **WHEN** Dave taps a text zone's name
- **THEN** its sheet offers only Point out

## MODIFIED Requirements

### Requirement: Point out a zone
A seated player SHALL be able to point out a whole zone with Point out in the zone's actions sheet (see Every zone opens an actions sheet). Everyone who can see the zone SHALL see its border pulse in the pointer's color with their name.

#### Scenario: Look at Discard
- **WHEN** Dave opens Discard's action sheet and taps Point out
- **THEN** Sam sees Discard's border pulse in Dave's color with "Dave"

#### Scenario: An overlapped column
- **WHEN** Dave taps P3's header in his overlapped P1–P7, which brings P3 to the front, then taps it again and chooses Point out in its sheet
- **THEN** Sam sees Dave's P3 pulse with "Dave"
