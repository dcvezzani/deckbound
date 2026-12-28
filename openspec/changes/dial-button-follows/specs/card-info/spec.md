## ADDED Requirements

### Requirement: The dial button follows its ring
A dial button's label and tap action SHALL be its current action: at first its own (Select in full view, Leave table in Info). While its ring is open the current action SHALL follow the focused action, tapping an action SHALL make it current, and closing the ring by tapping outside SHALL keep it. Opening the ring SHALL focus the current action. The current action SHALL last until full view or the panel closes. In full view, a card that does not offer the current action SHALL show Select instead.

#### Scenario: Dial to Flip, then tap the button
- **WHEN** a player in full view slides to Flip, lifts their finger and taps outside the ring
- **THEN** the button reads "Flip", and tapping it turns the card over

#### Scenario: Step to another card
- **WHEN** the button reads "Flip" and the player swipes to the next card
- **THEN** the button still reads "Flip"

#### Scenario: An action the card does not offer
- **WHEN** the button reads "Peek" and the player swipes to a face-up card
- **THEN** the button reads "Select" for that card

#### Scenario: Reopen full view
- **WHEN** the button reads "Flip" and the player closes full view and opens it again
- **THEN** the button reads "Select"
