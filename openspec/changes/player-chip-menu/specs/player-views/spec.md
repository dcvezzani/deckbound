# Spec Delta

## ADDED Requirements

### Requirement: Player menu
Holding a player's chip SHALL open that player's menu, in either mode. It SHALL offer, as they apply: seeing that player's side (or returning to one's own), showing their hand (see show), making it their turn in turn-based mode (with a confirmation) or I'm done on one's own chip during one's turn, and, on a phone shared with that person, switching the phone to them (one's own chip offers choosing who is playing). Spectators SHALL see only the viewing options.

#### Scenario: Open Sally's menu
- **WHEN** Dave holds Sally's chip in a turn-based game
- **THEN** a menu titled Sally offers See Sally's side, Show Sally's hand and Make it Sally's turn

#### Scenario: Switch from the chip
- **WHEN** Sally is a guest on Dave's phone and Dave holds Sally's chip and chooses Switch the phone to Sally
- **THEN** the phone shows "Pass the phone to Sally" and Sally's view appears when she taps
