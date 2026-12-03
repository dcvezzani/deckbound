# Spec Delta

## MODIFIED Requirements

### Requirement: Switching in real-time mode
In real-time mode there SHALL be no automatic handoff. On a phone with guests at the table, the player menu (opened by holding a chip) SHALL let the person holding the phone switch it to another person on it, in either mode: Switch the phone to them on that person's chip, or Who's playing on one's own chip. A cover SHALL show first. Switching SHALL NOT change the mode or whose turn it is. The table header SHALL have no separate switch button.

#### Scenario: Manual switch
- **WHEN** a person on the phone holds Kim's chip during a real-time game and chooses Switch the phone to Kim
- **THEN** the phone shows a cover for Kim and switches to Kim's view when she taps

#### Scenario: Back to my own view
- **WHEN** Dave handed his phone to his guest Sally and she holds Dave's chip and chooses Switch the phone to Dave
- **THEN** the cover asks for Dave, and Dave's own hand and view appear when he taps
