## MODIFIED Requirements

### Requirement: Panels
The bottom of the table screen SHALL offer Room chat, Lobby chat, Log, Notes and Info panels. A panel SHALL open above the bottom tabs without blocking them, so another tab can be chosen directly, and SHALL show unread counts for the chats. Info SHALL name the host, the mode and the areas. Its main button SHALL leave the table on a tap (after asking), and a press that slides SHALL open a ring offering Decks, Settings and Show or Hide markers; a spectator gets those as plain buttons.

#### Scenario: Switch panels
- **WHEN** the Lobby panel is open and the player taps Room
- **THEN** the Room chat replaces the Lobby chat

#### Scenario: Info's ring
- **WHEN** a player opens Info, presses Leave table and slides
- **THEN** a ring opens with Decks, Settings and Show markers, and lifting on Show markers turns markers on without leaving the table

#### Scenario: Leave with a tap
- **WHEN** a player opens Info and taps Leave table
- **THEN** they are asked whether to leave the table

### Requirement: Who played a card
Each card SHALL remember the seat of the player who last moved it into its current zone. Cards in zones other than hands and stacked piles SHALL show a badge with that player's initials in their seat color for 5 seconds after the move lands on the viewer's screen, and always with Show markers on. A player SHALL NOT see the badge on cards they placed. Moving a card within its zone SHALL keep its badge; dealing, applying a setup and shuffling SHALL clear it.

#### Scenario: Rebuffs are marked
- **WHEN** Sam plays a card onto Table and then Kim plays a card onto Table, while Dave has Show markers on
- **THEN** Dave sees an "S" badge in Sam's color on Sam's card and a "K" badge in Kim's color on Kim's card

#### Scenario: My own cards are unmarked
- **WHEN** Dave plays a card onto Table
- **THEN** Dave sees no badge on it, and Sam sees a "D" badge in Dave's color

#### Scenario: No badges after a deal
- **WHEN** the host deals cards into a spread zone
- **THEN** none of those cards show a badge

#### Scenario: Markers fade
- **WHEN** Sam plays a card onto Table and Dave has Show markers off
- **THEN** Dave sees an "S" badge on it for 5 seconds, and then none

#### Scenario: A timer per move
- **WHEN** Sam plays a card onto Table, and Kim plays one 3 seconds later
- **THEN** Sam's badge clears 5 seconds after his move and Kim's 5 seconds after hers

#### Scenario: Full view keeps the marker
- **WHEN** Dave opens Sam's card in full view after its badge has cleared
- **THEN** full view shows the "S" badge

### Requirement: Watching other players' moves
When another player moves or deals cards, every player SHALL see each card slide from where it was to where it lands, with the mover's name in their color travelling with it, and the destination zone and the zone the card left (or its stand-in) briefly outlined in that color. A batch SHALL finish within about a second. With reduced motion on, cards SHALL NOT slide; only the outline and name show.

#### Scenario: Sam plays onto Table
- **WHEN** Sam moves a card from Discard onto Table while Dave watches the same area
- **THEN** Dave sees the card slide from Discard to Table with "Sam" in Sam's color, and the borders of Discard and Table glow Sam's color

#### Scenario: A deal
- **WHEN** the host deals 20 cards
- **THEN** the cards fly out one after another and the deal finishes within about a second

## ADDED Requirements

### Requirement: Show markers
Each player SHALL be able to turn Show markers on or off from Info's ring. It SHALL be off by default, affect only that player's screen, and be remembered on their device. On, every card SHALL show its badge as described in Who played a card.

#### Scenario: Turn markers on
- **WHEN** Dave turns Show markers on
- **THEN** every card another player placed shows its badge until Dave turns it off, also after a reload
