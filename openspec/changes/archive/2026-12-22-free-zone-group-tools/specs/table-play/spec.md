## ADDED Requirements

### Requirement: Free zones grow to fit
A free zone SHALL be at least 190px tall and otherwise as tall as its lowest card plus half a card of spare room, growing as cards are placed lower and shrinking as they leave. Its width SHALL stay within the screen. Every player SHALL see the cards at the same heights.

#### Scenario: Building downwards
- **WHEN** a player places a card below the bottom of a free zone
- **THEN** the zone grows so the card and half a card of space below it fit

#### Scenario: Shrinking back
- **WHEN** the lowest card leaves a grown free zone
- **THEN** the zone shrinks to fit the remaining cards, never below 190px
