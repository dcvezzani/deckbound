## ADDED Requirements

### Requirement: Pull private cards in from the Areas row
While a seated player's private cards are not on the table, the Areas row SHALL show "+ Private cards" after the area tabs. Tapping it SHALL pull their private cards in and switch to the "Private cards" area, after which the entry SHALL go away. When the player has no private cards yet, tapping it SHALL open the card maker at the table, and saving the first card SHALL pull it in.

#### Scenario: One tap
- **WHEN** Dave, who has three private cards, taps "+ Private cards"
- **THEN** their cards arrive in the "Private cards" area, Dave sees that area, and "+ Private cards" is gone

#### Scenario: No cards yet
- **WHEN** Sam, who has no private cards, taps "+ Private cards", makes a "Wait" card and saves
- **THEN** the "Wait" card arrives in Sam's pile in the "Private cards" area

#### Scenario: Spectators
- **WHEN** Kim watches the table
- **THEN** there is no "+ Private cards"
