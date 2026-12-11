## ADDED Requirements

### Requirement: No stuck zoom on phones
On phones, every text field, text area and dropdown SHALL use text of at least 16 px, so that focusing it does not zoom the page in. Closing a sheet SHALL undo any page zoom, returning the page to its normal scale. Pinch zoom SHALL NOT be disabled.

#### Scenario: Making a private card
- **WHEN** a player on an iPhone makes a private card at the table, typing its text, and saves it
- **THEN** the table shows at its normal scale afterwards

#### Scenario: Every field is large enough
- **WHEN** the card maker and Pick from a card are open on a 375 px wide screen
- **THEN** every text field, text area and dropdown in them has text of at least 16 px
