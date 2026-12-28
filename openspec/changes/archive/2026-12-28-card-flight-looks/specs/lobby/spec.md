## ADDED Requirements

### Requirement: Card flights setting
The You sheet SHALL offer Card flights: Landing look (the default) or Flip mid-flight. The choice SHALL be saved with the player, follow them to any device they continue on, apply on every table they view, and change only their own screen.

#### Scenario: Choose Flip mid-flight
- **WHEN** Dave chooses Flip mid-flight in the You sheet and later continues as the same player in another browser
- **THEN** the You sheet shows Flip mid-flight there, and cards fly that way on his screen at every table

#### Scenario: Others are not affected
- **WHEN** Dave chooses Flip mid-flight
- **THEN** Juventa, with Landing look, still sees cards fly with their landing look
