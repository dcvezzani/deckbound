## MODIFIED Requirements

### Requirement: One private deck per player
Each player SHALL have at most one private deck, tied to their player identity and kept across sessions. The Decks area SHALL show it in its own section, "My private cards", apart from ordinary decks, and SHALL NOT list it in the public gallery or allow sharing, publishing or cloning it as a deck.

#### Scenario: First visit
- **WHEN** Dave opens Decks for the first time
- **THEN** they see a "My private cards" section holding the starter card, with a New card button

#### Scenario: Kept across sessions
- **WHEN** Dave makes two private cards, leaves and comes back later under the same player
- **THEN** their two private cards are still in "My private cards"

## ADDED Requirements

### Requirement: A starter card
A newly created private deck, for any player including a guest on a shared phone, SHALL hold one starter card that shows the card maker's features: text on two lines, a half-size colour block and white text. It SHALL behave as any private card. A private deck that already exists SHALL NOT gain one.

#### Scenario: Starter card
- **WHEN** Dave opens My private cards for the first time
- **THEN** it holds one card reading "Make it" and "yours" on two lines in white over a half-size colour block, which Dave can edit, clone or delete

#### Scenario: Existing decks untouched
- **WHEN** Sam, who already has three private cards, opens My private cards
- **THEN** Sam still has exactly those three cards
