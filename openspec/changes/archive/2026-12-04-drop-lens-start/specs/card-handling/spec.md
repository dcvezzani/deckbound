## ADDED Requirements

### Requirement: The lens starts at the default drop spot
When a lens opens, its marker SHALL start where a drop without a lens would land: the top of a pile or the end of a spread, column or hand, with that end of the row placed under the finger where the screen allows. Releasing before the finger moves SHALL drop the cards there. A pile SHALL NOT remember a drop point from an earlier scrub, fan or lens.

#### Scenario: Release as soon as the lens opens
- **WHEN** a player holds a dragged card over the Stock pile until its lens opens and releases without moving
- **THEN** the card becomes the top card of Stock

#### Scenario: An earlier scrub is forgotten
- **WHEN** a player scrubs the Stock pile's fan to its middle card, taps outside it, then drags a card from their hand, holds it over Stock until its lens opens and releases without moving
- **THEN** the card becomes the top card of Stock

#### Scenario: Add to the end of a spread
- **WHEN** a player holds a dragged card over a spread until its lens opens and releases without moving
- **THEN** the card becomes the last card of the spread

#### Scenario: Near the screen edge
- **WHEN** a player holds a dragged card over a pile at the right edge of the screen until its lens opens and releases without moving
- **THEN** the card becomes the top card of the pile
