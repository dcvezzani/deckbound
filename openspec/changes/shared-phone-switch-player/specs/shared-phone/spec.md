# Spec Delta

## MODIFIED Requirements

### Requirement: Switching in real-time mode
In real-time mode there SHALL be no automatic handoff. On a phone with guests at the table, a Switch player button in the table header SHALL open a "Who's playing?" chooser in either mode, letting the person holding the phone switch to another person on it by hand, showing a cover first. Switching SHALL NOT change the mode or whose turn it is.

#### Scenario: Manual switch
- **WHEN** a person on the phone chooses Kim in the switcher during a real-time game
- **THEN** the phone shows a cover for Kim and switches to Kim's view when she taps

#### Scenario: Back to my own view
- **WHEN** Dave handed his phone to his guest Sally and she taps Switch player and chooses Dave
- **THEN** the cover asks for Dave, and Dave's own hand and view appear when he taps
