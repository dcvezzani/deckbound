## ADDED Requirements

### Requirement: Saving a zone's settings keeps its cards in place
Saving a zone's settings without changing its kind SHALL leave every card where it is, including each card's spot in a free zone. Only a change of kind SHALL clear the cards' spots.

#### Scenario: Locking the height
- **WHEN** Dave turns on Lock height for Pyramid, a free zone with three cards laid out, and saves
- **THEN** the three cards stay exactly where they were

#### Scenario: Changing the kind
- **WHEN** Dave changes Pyramid from Free to Spread
- **THEN** its cards are laid out as a spread
