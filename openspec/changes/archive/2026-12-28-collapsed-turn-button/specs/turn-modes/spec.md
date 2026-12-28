## ADDED Requirements

### Requirement: Turn button in the collapsed header
While the header is collapsed in turn-based mode, the mode pill SHALL read Next for the active player, and a tap SHALL end their turn as Next on their chip does. For other seated players it SHALL read whose turn it is (e.g. "Sam's turn"), and a tap SHALL only show a short note naming the active player. Pressing and holding it SHALL open the switch sheet for any seated player. While the header is visible, or in real-time mode, a tap on the pill SHALL open the switch sheet as before.

#### Scenario: Next while collapsed
- **WHEN** it is Dave's turn, his header is collapsed and he taps Next on the pill
- **THEN** the turn passes to the next player, and Dave's pill reads that player's turn

#### Scenario: Someone else's turn
- **WHEN** it is Sam's turn and Dave, with his header collapsed, taps the pill reading "Sam's turn"
- **THEN** Dave sees "It's Sam's turn" and the turn does not change

#### Scenario: Hold to switch
- **WHEN** Dave, with his header collapsed, presses and holds the pill
- **THEN** the "Switch to real-time?" sheet opens

#### Scenario: Header visible
- **WHEN** Dave's header is visible and he taps Turn-based
- **THEN** the "Switch to real-time?" sheet opens, as before

#### Scenario: A missing player
- **WHEN** it is Sam's turn and Sam is away
- **THEN** any seated player can expand the header, hold the next player's chip and choose Make it their turn
