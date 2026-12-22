## ADDED Requirements

### Requirement: Swipe a panel down to close it
A footer panel (Room, Lobby, Log, Notes, Info) SHALL close when swiped down: from its header at any time, or from its content when the content is scrolled to the top. The panel SHALL follow the finger and close when let go past about a third of its height or flicked down; otherwise it SHALL spring back. While the content is not at the top, swiping down SHALL scroll it.

#### Scenario: Swipe the header
- **WHEN** a player drags the Log panel's header down past a third of its height and lets go
- **THEN** the Log panel closes

#### Scenario: A short drag
- **WHEN** a player drags the header down a little and lets go
- **THEN** the panel springs back and stays open

#### Scenario: Scroll first, then close
- **WHEN** the log is scrolled down and the player swipes down on it
- **THEN** the log scrolls toward the top and the panel stays open; a further swipe down from the top closes it
