## ADDED Requirements

### Requirement: Collapsible hand
A hand SHALL have a view: Open, Collapsed (a thin bar with its name, count and watchers) or Collapse when empty. The table SHALL have a default view, set by the host; each player MAY choose their own view, or follow the table default, remembered on their device for that table and never shared. A tap on the bar's chevron SHALL open or collapse the hand. A collapsed hand SHALL stay a drop target.

#### Scenario: Collapse my hand
- **WHEN** Dave taps the chevron on his open, empty hand on a phone
- **THEN** the hand shrinks to a bar of about 32 px showing "Your hand 0", the board gains the space, and other players see no change

#### Scenario: The table default
- **WHEN** the host sets the table's hand view to Collapse when empty, and Sam follows the table default
- **THEN** Sam's hand shows as a bar while it is empty and opens as soon as it holds a card

#### Scenario: My choice wins and is remembered
- **WHEN** Sam chooses Open as his hand view on a table whose default is Collapsed, then reloads the page
- **THEN** Sam's hand is open, and stays open after the reload, while other players follow the default

#### Scenario: Drop on a collapsed hand
- **WHEN** Dave carries a card over his collapsed hand bar
- **THEN** the hand row opens so the drop lens can choose a spot, the card lands there on release, and the hand folds back

#### Scenario: Cards arrive while collapsed
- **WHEN** the host deals 2 cards to Dave while Dave's hand is collapsed
- **THEN** Dave's hand opens for about 2.5 seconds showing them and folds back; a press inside it before then keeps it open until a press outside
