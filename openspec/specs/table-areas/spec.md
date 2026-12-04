# table-areas Specification

## Purpose
Lets a table be split into named areas (for example Main and Characters), each a screen of zones, so that not everything has to be on screen at once. Anyone at the table can edit an area, one person at a time, and every edit is announced to everyone.

## Requirements

### Requirement: Areas
A table SHALL have one or more named areas in tab order. Each area SHALL list its zones in order. A zone MAY appear in more than one area; it is then the same zone, so a change to it shows in every area it is in. A per-player zone SHALL appear as the editor chose: the viewed seat's copy, every seat's copy, or one seat's copy. A new table SHALL start with one area, Main, holding its starting zones, and a deck loaded onto the table SHALL add its pile to the first area.

#### Scenario: A new table
- **WHEN** a host creates a table with the standard layout and loads a deck
- **THEN** the table has one area, Main, holding Discard, Table and the deck's pile

#### Scenario: One zone in two areas
- **WHEN** the counter zone Scores is shown in both Main and Characters and a player raises a counter in Characters
- **THEN** the same counter shows the new value in Main

#### Scenario: The viewed player's copy
- **WHEN** Main shows Bank as the viewed player's copy and Dave taps Sally's chip
- **THEN** Main shows Sally's Bank in that place

### Requirement: Moving between areas
The table SHALL show one area at a time, with a tab for each area under the player chips. A player SHALL be able to change areas by tapping a tab, by swiping the table sideways outside the cards, or by tapping an area in the area map. Each player SHALL choose their area independently. A player's hand SHALL stay docked at the bottom whichever area is shown.

#### Scenario: Swipe to the next area
- **WHEN** a player on Main swipes the empty table from right to left
- **THEN** the next area, Characters, is shown for that player only and their hand is still at the bottom

### Requirement: Area map
The area map SHALL show every area of the table full-screen, each with its zones and their card counts. Tapping the Map tab SHALL open it, and tapping an area in it SHALL go to that area. Holding a dragged card in a top corner of the table SHALL also open it (see card-handling).

#### Scenario: Open the map by tapping
- **WHEN** a player taps Map
- **THEN** every area is shown with its zones and counts, and tapping Characters closes the map and shows Characters

### Requirement: One editor per area
Any seated player SHALL be able to start editing an area by tapping Edit, unless another player is already editing it. While a player edits an area, that area SHALL be locked for everyone else: its tab SHALL name the editor, and attempts by others to edit it SHALL be refused with the editor's name. Other areas MAY be edited by other players at the same time. The lock SHALL be released when the editor taps Done or leaves the table.

#### Scenario: Locked while someone edits
- **WHEN** Alex is editing Characters and Sam taps Edit on Characters
- **THEN** Sam is told "Alex is editing Characters" and cannot change its zones

#### Scenario: Released on leaving
- **WHEN** Sam is editing Main and leaves the table
- **THEN** Main is free for anyone to edit

### Requirement: Editing an area's zones
While editing an area, the editor SHALL be able to add a zone to it (with a name, a kind, compact or not, and optionally one per player), show zones from other areas in it, move its zones earlier or later, and edit a zone's name, kind, compact setting, width and new-row setting. When adding or showing a per-player zone, the editor SHALL choose which copies the area shows. The Add zone sheet SHALL stay open after adding a zone, keeping its entries, until the editor closes it.

#### Scenario: Add a zone to the area being edited
- **WHEN** Alex, editing Characters, adds a spread named Heroes
- **THEN** Heroes appears in Characters and not in Main

#### Scenario: Add similar zones quickly
- **WHEN** the editor adds a column named P1, changes the name to P2 and adds again
- **THEN** both columns are in the area and the sheet is still open showing P2 and Column

### Requirement: Removing zones
While editing an area, the editor SHALL be able to remove a zone. Removing a zone that is also in another area SHALL offer removing it from this area only. Removing a zone everywhere SHALL require choosing where its cards go when it holds any. A zone SHALL NOT be removed from its last area while it still exists.

#### Scenario: Remove from this area only
- **WHEN** the editor removes Scores from Characters while Scores is also in Main
- **THEN** Scores is gone from Characters and unchanged in Main

### Requirement: Managing areas
Any seated player SHALL be able to add an area by name; the player who adds it SHALL start editing it. The editor of an area SHALL be able to rename it, move its tab left or right, and remove it. A table SHALL keep at least one area. Removing an area SHALL keep its zones: any zone not shown in another area SHALL move to the first area.

#### Scenario: Remove an area without losing zones
- **WHEN** the editor removes the area Bank, whose Vault zone is in no other area
- **THEN** Bank's tab disappears and Vault is now in the first area

### Requirement: Edits are announced
Starting and finishing an edit, and every change to an area or its zones, SHALL be recorded in the table log and shown to every other player as a prominent notice. While a player is editing, they SHALL see a lasting banner saying that everyone can see they are editing.

#### Scenario: Others see each change
- **WHEN** Alex, editing Characters, adds the zone Heroes
- **THEN** every other player sees "Alex added Heroes to Characters"

### Requirement: Counter zones
A zone MAY be of the kind counters. A counter zone SHALL hold counters, each with a label and a value, shown with minus and plus buttons; any seated player SHALL be able to add a counter to it, change a counter and remove one. Cards SHALL NOT be moved into a counter zone. Removing a counter zone SHALL remove its counters.

#### Scenario: Cards refused
- **WHEN** a player drops a card on a counter zone
- **THEN** the card stays where it was

### Requirement: Tables from before areas
A table saved before areas existed SHALL open with one area, Main, holding its zones in their existing order.

#### Scenario: An old table is loaded
- **WHEN** the server loads a table saved without areas
- **THEN** it has one area, Main, with all of its board zones

### Requirement: Every player's copies together
Every-player zones that follow each other in an area SHALL be shown together, by player: one row per seat in seat order, each row marked with that player's color and name and showing their hand count, and holding that player's copy of each of those zones, in area order, as compact columns. Each column SHALL be its own zone for dropping and handling, and seats that join later SHALL get a row. A single every-player zone SHALL be shown the same way.

#### Scenario: Everyone's Bank
- **WHEN** an area shows every player's copy of Bank at a table with Dave, Sally and Fred
- **THEN** the area has rows for Dave, Sally and Fred in seat order, each with their Bank, and a card dropped on Sally's Bank lands in Sally's Bank

#### Scenario: The whole table at a glance
- **WHEN** an area shows every player's copies of P1 to P7 in a row
- **THEN** each player has one row with their P1 to P7 side by side as compact columns

### Requirement: Telling players' zones apart
A copy of a per-player zone SHALL be shown in its player's row, which carries that player's color as a strip along its side and the player's name, so the zone itself is titled with its own name only ("Bank").

#### Scenario: A pinned copy
- **WHEN** an area shows Sally's copy of Bank
- **THEN** it appears in a row marked with Sally's name and color, titled "Bank", whoever's side is being viewed

### Requirement: Showing several zones at once
When showing zones from other areas, the editor SHALL be able to choose several zones at once, with one copies choice applying to the per-player ones, and add them together in their source order.

#### Scenario: Show several zones at once
- **WHEN** the editor of Full public ticks P1, P2 and P3 from Tableaus, chooses every player's copy and confirms
- **THEN** Full public shows every player's P1, P2 and P3, in that order

### Requirement: Every per-player zone shows by player
Per-player zones that follow each other in an area SHALL be shown as player rows whichever copies form they use. The viewed player's copies SHALL form a row for the player whose side is shown, which changes when another player's side is shown. A pinned copy SHALL join its player's row; a run with several players SHALL show one row per player in seat order. A single per-player zone SHALL also be shown as a player row. Shared zones SHALL split a run.

#### Scenario: One player's tableau in one row
- **WHEN** an area shows the viewed player's copies of P1 to P7 and Dave's side is shown
- **THEN** the area has one row marked Dave with his P1 to P7 side by side as compact columns

#### Scenario: Another player's side
- **WHEN** a player taps Joe's chip in that area
- **THEN** the row shows Joe's name, color and P1 to P7

#### Scenario: A lone zone
- **WHEN** an area shows only the viewed player's copy of Tricks
- **THEN** it appears as a player row holding Tricks

#### Scenario: A shared zone splits the run
- **WHEN** an area shows Dave's P1, then the shared Stock, then Dave's P2
- **THEN** P1 and P2 appear in two separate Dave rows with Stock between them
