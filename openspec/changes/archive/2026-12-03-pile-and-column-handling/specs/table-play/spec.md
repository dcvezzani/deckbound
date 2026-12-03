# Spec Delta

## ADDED Requirements

### Requirement: Quick pile actions
A pile's actions SHALL also offer Select all, which opens the pile's fan with every card selected so that dragging moves the whole pile (or, after deselecting some, part of it), and Flip top card, which turns over only the top card.

#### Scenario: Move a whole deck
- **WHEN** a player chooses Select all on a pile of 40 and pulls a card up and drops it on another zone
- **THEN** all 40 cards move there in their order

#### Scenario: Flip top card
- **WHEN** a player chooses Flip top card on a face-down pile
- **THEN** only the top card turns face up
