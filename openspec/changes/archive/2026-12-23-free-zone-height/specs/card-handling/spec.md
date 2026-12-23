## ADDED Requirements

### Requirement: Free zone height
An unlocked free zone SHALL show players who can edit zones a handle on its bottom edge; dragging it sets the zone's height, never below what fits its cards, and cards placed lower still grow the zone. Double-tapping the handle SHALL return it to fitting its cards. A Lock height switch SHALL freeze the zone at its current height: no handle, no growing or shrinking, and placing or moving cards stops at the bottom edge. Each resize, lock and unlock SHALL be one undoable log entry.

#### Scenario: Making room
- **WHEN** Dave drags the handle of the empty Pyramid zone down
- **THEN** Pyramid grows as he drags, keeps that height when he lets go, and the log says Dave resized Pyramid

#### Scenario: Not shorter than its cards
- **WHEN** Dave drags Pyramid's handle up past its lowest card
- **THEN** the zone stops shrinking at the height that fits that card

#### Scenario: Back to fit
- **WHEN** Dave double-taps Pyramid's handle
- **THEN** Pyramid returns to the height that fits its cards

#### Scenario: Locked edge
- **WHEN** Pyramid's height is locked and Dave carries a card below its bottom edge
- **THEN** the landing outline stops at the edge, the card lands there, and Pyramid keeps its height without a handle

#### Scenario: Unlocking
- **WHEN** Dave turns Lock height off
- **THEN** the handle returns and the zone again grows for cards placed lower
