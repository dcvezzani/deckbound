## MODIFIED Requirements

### Requirement: Panels
The bottom of the table screen SHALL offer Room chat, Lobby chat, Log, Notes and Info panels. A panel SHALL open above the bottom tabs without blocking them, so another tab can be chosen directly, and SHALL show unread counts for the chats. Info SHALL name the host, the mode and the areas. Its main button SHALL leave the table on a tap (after asking), and a press that slides SHALL open a ring offering Leave table, Decks, Settings and Show or Hide markers; a spectator gets those as plain buttons.

#### Scenario: Switch panels
- **WHEN** the Lobby panel is open and the player taps Room
- **THEN** the Room chat replaces the Lobby chat

#### Scenario: Info's ring
- **WHEN** a player opens Info, presses Leave table and slides
- **THEN** a ring opens with Leave table, Decks, Settings and Show markers, and Show markers turns markers on without leaving the table

#### Scenario: Leave with a tap
- **WHEN** a player opens Info and taps Leave table
- **THEN** they are asked whether to leave the table

## ADDED Requirements

### Requirement: Info's button follows its ring
Info's main button SHALL follow its ring as described in The dial button follows its ring: dialling or tapping Decks, Settings or Show or Hide markers SHALL make the button read and do that, and closing Info SHALL return it to Leave table. Leave table SHALL ask before leaving whether it is run from the button or the ring.

#### Scenario: Settings on the button
- **WHEN** Dave dials to Settings and taps outside the ring
- **THEN** the button reads "Settings", and tapping it opens Settings

#### Scenario: Back to Leave table
- **WHEN** the button reads "Settings" and Dave closes Info and opens it again
- **THEN** the button reads "Leave table"
