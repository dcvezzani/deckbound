## ADDED Requirements

### Requirement: Reactions
A seated player SHALL be able to send a preset reaction from a button in their hand's header, open or folded, which opens a tray of reactions (I won!, Good game, Wow! Great play, Terrible luck, Nice, Haha, Oops, Close one!, Your turn!, One sec…, Thanks, Rematch?), each with an emoji. One tap SHALL send it and close the tray. Spectators SHALL have no reaction button.

#### Scenario: Send a reaction
- **WHEN** Sam taps the reaction button in his hand header and taps "Wow! Great play"
- **THEN** the tray closes and the reaction is sent to the table

#### Scenario: Hand folded
- **WHEN** Sam's hand is folded to its bar
- **THEN** the reaction button is still on the bar

### Requirement: Reactions are shown to the table
Every participant at the table SHALL see a reaction as a bubble from the sender's player chip for about 3 seconds, or at the top of the screen when the chips are folded away, and as a line in room chat. A player SHALL NOT see reactions from a player they muted, a player muted by the host in room chat SHALL NOT be able to react, and a player SHALL be limited to one reaction per second.

#### Scenario: Others see it
- **WHEN** Sam sends "Wow! Great play"
- **THEN** Dave sees a "Wow! Great play" bubble from Sam's chip, and room chat shows "Sam: 😮 Wow! Great play"

#### Scenario: Chips folded
- **WHEN** Dave has folded away the player chips and Sam sends "Good game"
- **THEN** Dave sees the "Good game" bubble at the top of the screen, naming Sam

#### Scenario: Muted
- **WHEN** Dave has muted Sam and Sam sends a reaction
- **THEN** Dave sees no bubble and no chat line for it

#### Scenario: Too fast
- **WHEN** Sam sends a second reaction within one second
- **THEN** the second is refused
