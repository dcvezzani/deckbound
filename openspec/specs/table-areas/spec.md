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

#### Scenario: Move a tab from the sheet
- **WHEN** the editor of Bank chooses Rename, move or remove area, then Move tab left
- **THEN** Bank's tab moves one place left for everyone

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
Every-player zones that follow each other in an area SHALL be shown together, by player: one row per seat in seat order, each row marked with that player's color and name and showing their hand count, and holding that player's copy of each of those zones, in area order, each drawn by its own Kind and Compact setting. Each column SHALL be its own zone for dropping and handling, and seats that join later SHALL get a row. A single every-player zone SHALL be shown the same way.

#### Scenario: Everyone's Bank
- **WHEN** an area shows every player's copy of Bank at a table with Dave, Sally and Fred
- **THEN** the area has rows for Dave, Sally and Fred in seat order, each with their Bank, and a card dropped on Sally's Bank lands in Sally's Bank

#### Scenario: The whole table at a glance
- **WHEN** an area shows every player's copies of P1 to P7, all set to Compact, in a row
- **THEN** each player has one row with their P1 to P7 side by side as compact columns

#### Scenario: A spread that is not compact
- **WHEN** an area shows every player's copy of Character, a spread that is not compact, and Dave's copy holds 2 cards
- **THEN** Dave's row shows both cards side by side at full size, and the zone's header shows its name and count without overlap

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
- **WHEN** an area shows the viewed player's copies of P1 to P7, all set to Compact, and Dave's side is shown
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

### Requirement: Moving several zones together
While editing an area, tapping a zone's header SHALL select or deselect it, and with zones selected a bar SHALL offer: earlier and later, moving them one place as a group in their order (zones not next to each other first gathered at the first pick, or the last for later); Move to the start, the end, or before a chosen zone; and Move to another area, joining its end. Each SHALL be one action with one Undo step.

#### Scenario: Step a group
- **WHEN** the editor of Main selects P2 and P3 in Stock, P1, P2, P3 and taps earlier
- **THEN** Main shows Stock, P2, P3, P1

#### Scenario: Gather scattered picks
- **WHEN** the editor selects P1 and P3 in P1, P2, P3, P4 and taps later
- **THEN** Main shows P2, P1, P3, P4

#### Scenario: Move before a zone
- **WHEN** the editor selects P5, P6 and P7 and chooses Move to, before P1
- **THEN** P5, P6 and P7 come just before P1 in that order

#### Scenario: Move to another area
- **WHEN** the editor selects P1 to P7 in Main and chooses Move to Tableau
- **THEN** P1 to P7 are at the end of Tableau in order and no longer in Main

#### Scenario: Another editor holds the destination
- **WHEN** Sam is editing Tableau and Alex, editing Main, moves zones to Tableau
- **THEN** Alex is told "Sam is editing Tableau" and nothing moves

#### Scenario: One Undo
- **WHEN** the editor moves three selected zones to the end and taps Undo
- **THEN** all three return to where they were

### Requirement: Showing per-player zones as zones
For each per-player zone an area shows, the area SHALL offer Show as: By player (the default, shown in player rows) or As zones, which takes precedence over showing by player: each shown copy is drawn as an ordinary zone in area order with its own Kind, Overlap, Compact and Start a new row. The choice SHALL belong to the area, set while editing it, and SHALL be kept when the zone moves to another area.

#### Scenario: Different views of the same zones
- **WHEN** Main shows the viewed player's P1 to P7 As zones, set to overlap, and Public shows every player's P1 to P7 By player
- **THEN** Main draws Dave's P1 to P7 as one overlapped group titled P1 to P7, and Public shows one row per player

#### Scenario: Every copy as zones
- **WHEN** an area shows every player's Bank As zones at a table with Dave and Sally
- **THEN** it draws two zones, "Dave's Bank" and "Sally's Bank", in seat order

#### Scenario: Change it for one area only
- **WHEN** the editor of Main opens P1's edit sheet and sets "In Main: Show as" to By player
- **THEN** Main shows P1 in a player row and other areas are unchanged

#### Scenario: Carried by a move
- **WHEN** zones shown As zones in Main are moved to Tableau
- **THEN** Tableau shows them As zones

#### Scenario: Existing tables
- **WHEN** a table made before this change is opened
- **THEN** every area shows its per-player zones By player

### Requirement: Switching a zone between shared and one per player
While editing an area, the editor SHALL be able to switch a zone between shared and one per player from its Edit sheet. Made per-player, every seat SHALL get a copy and the zone's cards SHALL go to the editor's copy; the editor SHALL choose which copies the area shows. Made shared, every copy's cards SHALL be gathered into the one zone, player by player in seat order. Areas showing the zone SHALL keep showing it, and the switch SHALL be announced.

#### Scenario: Shared to one per player
- **WHEN** Dave, editing Main, ticks One per player on the shared Character spread holding Hermione and saves
- **THEN** Dave and Sam each have a Character spread, Hermione is in Dave's, and the log reads "Dave made Character one per player"

#### Scenario: One per player to shared
- **WHEN** Dave unticks One per player on Character while his copy holds one card and Sam's holds two
- **THEN** there is one shared Character holding Dave's card then Sam's two, and the log reads "Dave made Character shared"

#### Scenario: Copies to show
- **WHEN** Dave ticks One per player on a zone and chooses Every player and Show as zones
- **THEN** Main shows every player's copy as its own zone

### Requirement: Text zones
A zone MAY have the Text layout. A text zone SHALL show its text, up to 500 characters of plain text with line breaks kept, large and centred and shrunk to fit the zone. Cards SHALL NOT be moved into a text zone. A text zone MAY be one per player, each player's copy holding its own text, and SHALL support width, new row and compact like other zones.

#### Scenario: A reminder on the table
- **WHEN** a player adds a Text zone named Conditions with the text "Dark Arts active"
- **THEN** every player sees "Dark Arts active" in the Conditions zone

#### Scenario: Cards cannot be dropped on it
- **WHEN** a player drops a card on a text zone
- **THEN** the card goes back where it came from

#### Scenario: One per player
- **WHEN** a Text zone Status is one per player and Sam's copy says "Stunned"
- **THEN** Dave viewing Sam's side sees "Stunned" in Status, and his own copy is unchanged

### Requirement: Editing a text zone
Any seated player SHALL be able to edit any text zone, including another player's copy, by pressing and holding it (or tapping it while it is empty) to open a text box and saving. Editing SHALL be allowed whatever the turn rule. Spectators SHALL NOT edit text zones.

#### Scenario: Kim edits Sam's status
- **WHEN** Kim, viewing Sam's side, holds Sam's Status zone, writes "Free" and saves
- **THEN** everyone sees "Free" in Sam's Status

#### Scenario: Not during a spectator's visit
- **WHEN** a spectator holds a text zone
- **THEN** no editor opens

### Requirement: Text changes are visible
When a player changes a text zone, every other player who can see the zone SHALL see its border glow briefly in the editor's color with the editor's name, and the table log SHALL record the change with the new text.

#### Scenario: Conditions change
- **WHEN** Sam changes Conditions to "No healing this round"
- **THEN** Dave sees Conditions glow in Sam's color with "Sam", and the log reads "Sam changed Conditions: No healing this round"

### Requirement: Move a tab from the Areas row
While a player edits an area, its tab in the Areas row SHALL have a button to move it one place left and one to move it one place right. A button SHALL be disabled when the tab is already at that end, and neither SHALL show when the table has one area. Players who are not editing that area SHALL not see them.

#### Scenario: Move the tab with its arrows
- **WHEN** Dave edits Bank, the second of Main, Bank and Hand, and taps its left arrow
- **THEN** the tabs read Bank, Main, Hand for every player, and Bank's left arrow is disabled

#### Scenario: Not while not editing
- **WHEN** Sam looks at the Areas row while Dave edits Bank
- **THEN** Sam sees no arrows

### Requirement: Empty seats have no row
In player-by-player areas, a seat with no player and no cards in any of its zones SHALL have no row. Its row SHALL return as soon as a player sits there or cards arrive in one of its zones.

#### Scenario: Bill's empty seat
- **WHEN** Bill was removed and his seat holds no cards, at a table with two seats
- **THEN** the Public area shows only Dave's row

### Requirement: Adding a zone from the library
While editing an area, the Add zone sheet SHALL offer the editor's saved zones; choosing one SHALL add an empty copy of it to the area with its definition (kind, settings, one per player, text, and a free zone's height, lock and card positions), announced like any added zone.

#### Scenario: Pull a pyramid
- **WHEN** Dave edits Main, opens Add zone and picks Pyramid from My zones
- **THEN** Main gains an empty free zone named Pyramid with the saved height, lock and 28 position outlines, and the log says Dave added Pyramid

#### Scenario: Nothing saved yet
- **WHEN** Sam, who has no saved zones, opens Add zone
- **THEN** From My zones says he has no saved zones and how to save one

### Requirement: Duplicating zones
With zones selected while editing an area, the bar SHALL offer Duplicate: each selected zone gets an empty copy right after it in the area, with its kind and settings (a free zone's height, lock and card positions too) and the next free numbered name. A per-player zone's copy SHALL be per-player with the same copies shown. It SHALL be one action, one log entry and one Undo step.

#### Scenario: Duplicate a column
- **WHEN** the editor of Main selects T1, an overlapping column with three cards, and chooses Duplicate
- **THEN** an empty overlapping column named T1 2 appears right after T1 and the log says the editor duplicated T1

#### Scenario: Numbering continues
- **WHEN** Main already has Pyramid and Pyramid 2 and the editor duplicates Pyramid
- **THEN** the copy is named Pyramid 3

### Requirement: Editing zones together
With two or more zones selected while editing an area, the bar SHALL offer Edit, a sheet with the settings all of them have; a setting they disagree on SHALL show Mixed and stay unless changed. It SHALL also offer Kind for all, warning when free zones would lose their layouts and refusing, naming them, when a zone must be empty and is not, and Name as, numbering them in board order. Saving SHALL be one action, log entry and Undo step.

#### Scenario: One width for four
- **WHEN** the editor selects four foundations, two Fit and two Half, and sets Width to Half
- **THEN** all four are Half and the log says the editor edited 4 zones

#### Scenario: Mixed stays
- **WHEN** the editor selects zones whose colours differ, changes only Compact and saves
- **THEN** each keeps its own colour

#### Scenario: Numbered names
- **WHEN** the editor selects seven columns and enters Tableau in Name as
- **THEN** they are named Tableau 1 to Tableau 7 in their board order

#### Scenario: Changing kind warns
- **WHEN** the selection includes two free zones holding cards and the editor sets Kind to Spread
- **THEN** the sheet warns that 2 free zones will lose their card spots and positions before saving

#### Scenario: Kind refused
- **WHEN** the editor sets Kind to Text for zones one of which holds cards
- **THEN** nothing changes and the sheet names the zone that must be emptied first

### Requirement: Removing empty zones
While editing an area, the editor SHALL be able to remove its empty zones (no cards; every copy, for a per-player zone), never text or counter zones nor a deck's home pile. A confirm SHALL list them first, noting any also shown in another area. It SHALL be one action, log entry and Undo step.

#### Scenario: Tidy up
- **WHEN** Main holds Stock (a deck's home, empty), Notes (text), P1 (two cards) and empty P2 and P3, and the editor chooses Remove empty zones and confirms
- **THEN** P2 and P3 are removed and Stock, Notes and P1 stay

#### Scenario: Shown elsewhere
- **WHEN** an empty zone in Main is also shown in Area 2
- **THEN** the confirm says it is also in Area 2 and that removing it takes it off the table

### Requirement: Moving zones far
While editing an area, holding or right-clicking an earlier or later arrow, on a zone or on the zone selection bar, SHALL open a menu that moves those zones to the first or last place, or halfway there. Halfway SHALL cover half the remaining places, rounded up, so it always moves at least one. A tap SHALL still move one place. Move to… SHALL also offer the halfway moves. Each move SHALL be one action with one Undo step.

#### Scenario: Halfway to first
- **WHEN** the editor holds ← on the last of 9 zones and taps Halfway to first four times
- **THEN** the zone is 5th, then 3rd, then 2nd, then 1st

#### Scenario: Last
- **WHEN** the editor holds → on the 2nd of 9 zones and taps Last
- **THEN** the zone is 9th and the menu closes

#### Scenario: Several zones
- **WHEN** the editor selects the last two of 10 zones, holds ← on the bar and taps Halfway to first
- **THEN** the two are 5th and 6th, in the same order

#### Scenario: Nothing further
- **WHEN** a zone is already first
- **THEN** its ← arrow is disabled and opens no menu

#### Scenario: A tap is unchanged
- **WHEN** the editor taps → on a zone
- **THEN** it moves one place later and no menu opens

### Requirement: Moved zones stay in view
After the editor moves zones with an arrow or its menu, the page SHALL scroll, when needed, so that the moved zone, or the first of several, is in view. Other players' pages SHALL NOT be scrolled to it: they keep showing what those players were looking at.

#### Scenario: Sent to the start
- **WHEN** the editor sends a zone from the bottom of a long area to the first place
- **THEN** their page scrolls up to show it, and Sam, looking at other zones, still sees those
