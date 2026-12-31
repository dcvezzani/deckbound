# table-play Specification

## Purpose
Provides a shared, rules-free card table that behaves like a physical one. Players arrange cards into zones and perform the common physical card actions; the system enforces no game rules.

## Requirements

### Requirement: No game rules enforced
The table SHALL NOT enforce any game's rules. Any seated player SHALL be able to perform any card action allowed by the turn mode, the privacy of hands and the area locks.

#### Scenario: Unusual play
- **WHEN** a player moves three cards from the discard pile into their hand
- **THEN** the move succeeds and is logged

### Requirement: Zones
The table SHALL organize cards into zones. A zone SHALL be shared, or one per player (each seat has its own copy, named for that seat). Each zone SHALL have a name and a kind: pile (stacked, top card shown with a count), spread (a row of cards side by side), column (cards cascading downward), free (cards placed anywhere inside the zone) or counters (see table-areas). Each zone header SHALL show its name and card count. Each seat SHALL have a private hand.

#### Scenario: A spread shows every card
- **WHEN** a spread holds four face-up cards
- **THEN** all four are visible side by side and the header shows 4

### Requirement: Zone layout
Each area SHALL lay its zones out in order, wrapping into rows; piles and columns SHALL take only the room they need, and other zones a full row, unless the zone's width is set to fit, half or full. A zone set to start a new row SHALL begin a new line. A compact zone SHALL draw its cards small and take only the room they need (compact dice MAY wrap to fill a line), and compact zones next to each other, other than dice that wrap this way, SHALL sit close together, so several fit side by side.

#### Scenario: Piles share a row
- **WHEN** an area holds Draw and Discard piles followed by a spread
- **THEN** the two piles sit side by side and the spread takes the next row

#### Scenario: Compact columns side by side
- **WHEN** an area holds seven compact columns on a phone
- **THEN** they sit side by side in one or two rows with small cards

#### Scenario: Seven columns on their own line
- **WHEN** an area holds Discard and Stock piles followed by seven compact columns P1 to P7, with P1 set to start a new row, on a 375 px wide phone
- **THEN** the two piles share the first line and all seven columns sit side by side on the next

#### Scenario: Half width
- **WHEN** two spreads are both set to half width
- **THEN** they sit side by side, each taking half the row

### Requirement: Card face state
Every card SHALL be face up or face down. A face-down card SHALL show its back to everyone, including its owner outside the hand. Cards in a player's own hand SHALL always show their faces to that player. A card moved from a player's hand onto any zone that is not a hand SHALL be played face up. Flip SHALL turn the selected cards over, and Turn over SHALL turn a whole pile over, reversing its order.

#### Scenario: Play from the hand
- **WHEN** a player drags a card from their hand onto the Discard pile
- **THEN** it lands face up and every player sees its face

### Requirement: Private hands
A player's hand SHALL be visible only to that player, except to a player viewing it with Show (see show). Everyone SHALL see each hand's card count on the player chips.

#### Scenario: Hidden from others
- **WHEN** Sam holds 5 cards
- **THEN** other players see 5 on Sam's chip and only card backs on Sam's side of the table

### Requirement: Moving cards
A player SHALL be able to move one card or a selection between zones, into a player's hand by dropping on their chip, and to a chosen position in a pile, spread, column or hand, or to a chosen spot in a free zone (see card-handling). A move SHALL keep the moved cards in their order, except onto a pile (see Stacking a group on a pile). Moving or drawing cards out of another player's hand or per-player zone SHALL happen at once, with no permission asked.

#### Scenario: Move to a chosen position
- **WHEN** a player drops a card into a spread between its second and third cards
- **THEN** the card becomes the spread's third card

#### Scenario: Take from another player's hand
- **WHEN** Alex drags a card out of Sam's hand onto the Table
- **THEN** the card is on the Table at once and Sam is not asked

### Requirement: Pile actions
Tapping a pile SHALL open its actions: Show (when it holds cards the player cannot see), Shuffle, Draw 1 into one's hand, Deal (see Dealing to chosen players), Turn over, All face down, All face up, Gather all cards here, and Top card info (see card-info). Shuffling SHALL use the server's secure random number generator.

#### Scenario: Deal
- **WHEN** a player chooses Deal with 3 on a pile of 52 with four players seated, leaving every player chosen
- **THEN** each player's hand gets 3 cards and the pile holds 40

#### Scenario: Gather
- **WHEN** a player chooses Gather all cards here on the deck's pile
- **THEN** every card on the table returns to that pile face down and upright

#### Scenario: Top card info
- **WHEN** a player chooses Top card info on a Discard pile whose top card is face up
- **THEN** card info opens for that card

#### Scenario: All face down
- **WHEN** a player chooses All face down on a pile with some cards face up
- **THEN** every card in the pile is face down, in the same order

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL replace the bottom tabs at the same height and show how many are selected, and from how many zones when more than one. It SHALL offer Info for exactly one card, Point, Clear and More…, and SHALL fit on one line on a phone without scrolling. Flip, Rotate and Reverse SHALL be hidden while any selected card is in another player's hand or per-player zone. The tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card, taps More… and taps Rotate
- **THEN** the card turns an eighth turn (45° clockwise) for everyone and keeps its size, and the menu stays open

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card

#### Scenario: The hand stays put
- **WHEN** a player taps a card in their hand to select it
- **THEN** the toolbar replaces the bottom tabs and the hand does not move

#### Scenario: Flip across zones
- **WHEN** a player selects a card in their hand and two in the Table spread, taps More… and taps Flip
- **THEN** all three cards turn over and stay selected, and the menu offered no Reverse

#### Scenario: Fits on a phone
- **WHEN** a player on a phone selects three cards in their hand
- **THEN** the count, Point, Clear and More… all show on one line, none cut off

#### Scenario: Eight positions
- **WHEN** a player taps Rotate eight times on one card
- **THEN** the card passes through every 45° position and ends upright

### Requirement: Counters and notes
Counters SHALL live in counter zones (see table-areas). The table SHALL also have one shared notes text that every seated player can read and edit from the Notes panel. No meaning is attached to counter values or notes.

#### Scenario: Track a score
- **WHEN** a player adds a counter "Alex score" to the Scores zone and raises it to 26
- **THEN** every participant sees "Alex score" at 26

### Requirement: Table log and undo
The table SHALL keep an ordered, timestamped log of actions, worded so that it reveals no hidden information, shown in the Log panel. The participant who performed the most recent card action SHALL be able to undo it within 10 seconds with the header's Undo button, provided no other action has happened since.

#### Scenario: Undo a misplay
- **WHEN** a player moves a card to the wrong zone and taps Undo within 10 seconds, before anyone else acts
- **THEN** the card returns to its previous zone, position and face, and the log records the undo

### Requirement: Spectators
Spectators SHALL see shared zones, counters, the log and hand counts, but SHALL NOT see private hands or perform any table action.

#### Scenario: Spectator view
- **WHEN** a spectator watches a table
- **THEN** they see face-up shared cards and hand counts, and no card can be moved by them

### Requirement: Copy number display
Card faces of definitions with more than one copy SHALL show a small copy-number badge (for example "2/3") in a corner. Copy numbers SHALL never be shown for a card whose face the viewer cannot see.

#### Scenario: Badge on a visible duplicate
- **WHEN** "Goblin #2 of 3" is face up in a shared spread
- **THEN** every participant sees a "2/3" badge on its face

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

### Requirement: Taking is visible to everyone
Taking cards out of another player's hand or per-player zone SHALL be recorded in the table log without naming any card the other players cannot see, and each player taken from SHALL get a notice naming who took how many cards, also when one move takes from several players or mixes their cards with others. The player taking SHALL NOT be able to flip, rotate, reverse or shuffle cards while they are still in another player's hand or per-player zone.

#### Scenario: The owner is told
- **WHEN** Alex takes one face-down card from Sam's hand into his own hand
- **THEN** the log reads that Alex took a card from Sam's hand, Sam sees a notice saying so, and no card is named to Kim

#### Scenario: Rearranging another player's cards is refused
- **WHEN** Alex tries to flip a card that is in Sam's hand
- **THEN** the flip is refused and the card is unchanged

#### Scenario: One move from several hands
- **WHEN** Alex drags one card from Sam's hand, one from Kim's hand and one from the Table spread to his hand together
- **THEN** Sam and Kim each get a notice that Alex took a card from them, and the log names no card either of them could not see

### Requirement: Quick pile actions
A pile's actions SHALL also offer Select all, which opens the pile's fan with every card selected so that dragging moves the whole pile (or, after deselecting some, part of it), and Flip top card, which turns over only the top card.

#### Scenario: Move a whole deck
- **WHEN** a player chooses Select all on a pile of 40 and pulls a card up and drops it on another zone
- **THEN** all 40 cards move there in their order

#### Scenario: Flip top card
- **WHEN** a player chooses Flip top card on a face-down pile
- **THEN** only the top card turns face up

### Requirement: Dealing to chosen players
The Deal sheet SHALL let a player choose a number of cards for each recipient, the recipients (any combination of seated players, themselves included, with Everyone and Just me shortcuts; everyone by default), and whether the cards arrive face down (default) or face up. Cards SHALL be dealt one at a time round the chosen players in seat order. When the pile runs out, dealing SHALL stop and the dealer SHALL be told how many cards were dealt.

#### Scenario: Draw three
- **WHEN** a player opens Deal on a pile, chooses Just me and 3, and deals
- **THEN** three cards from the top of the pile are in their hand

#### Scenario: Deal to one player
- **WHEN** a player deals 2 to Sally only
- **THEN** Sally's hand gets 2 cards and no one else's changes

#### Scenario: Not enough cards
- **WHEN** a player deals 5 to each of three players from a pile of 7
- **THEN** 7 cards are dealt and the dealer is told the pile ran out after 7 cards

### Requirement: Hand transfers are announced to everyone
Whenever a player moves cards into or out of another player's hand (taking, giving through a chip or the hand row, or drawing from that hand), every participant SHALL see a prominent notice naming who moved how many cards from or to whose hand. The hand owner's notice SHALL name the cards; other notices SHALL name only cards every participant could see.

#### Scenario: Everyone sees a take
- **WHEN** Alex takes one face-down card from Sam's hand into his own while Kim is at the table
- **THEN** Kim sees "Alex took 1 card from Sam's hand", and Sam's notice names the card

#### Scenario: Everyone sees a gift
- **WHEN** Alex drops a card on Sam's hand row
- **THEN** every participant sees a notice that Alex passed a card to Sam

### Requirement: Overlapped columns
A column zone SHALL have a setting, Overlap with neighbouring columns, offered when adding or editing it and saved with setups. Consecutive columns with it on SHALL form a group where each covers the right part of the one before, every card's corner visible, with cards larger than compact. Start a new row SHALL start a new group. Each column SHALL stay its own zone, taking drops on its visible part, header and the space below its cards.

#### Scenario: Seven bigger columns across a phone
- **WHEN** an area holds seven columns P1 to P7 with Overlap on, on a 375 px wide phone
- **THEN** all seven sit on one line, overlapping, with cards larger than compact cards and every card's corner index visible

#### Scenario: A new row splits the group
- **WHEN** P4 of seven overlapping columns is set to start a new row
- **THEN** P1 to P3 form one group and P4 to P7 another, on the next line

#### Scenario: Editing draws them as ordinary columns
- **WHEN** the area holding an overlapped group is being edited
- **THEN** its columns draw as ordinary columns, each with its own edit buttons, and overlap again when editing is done

#### Scenario: Still separate zones
- **WHEN** a player drops a card on the visible part of P3 in an overlapped group
- **THEN** the card lands at the end of P3 and the log names P3

#### Scenario: Drop on a header or below the cards
- **WHEN** a player drops a card on P3's header, and then another card in the empty space below P3's cards
- **THEN** both cards land at the end of P3

### Requirement: Collapsible hand
A hand SHALL have a view: Open, Collapsed (a thin bar with its name, count and watchers) or Collapse when empty. The table SHALL have a default view, set by the host; each player MAY choose their own view, or follow the table default, remembered on their device for that table and never shared. A tap on the bar's chevron SHALL open or collapse the hand. A collapsed hand SHALL stay a drop target.

#### Scenario: Collapse my hand
- **WHEN** Dave taps the chevron on his open, empty hand on a phone
- **THEN** the hand shrinks to a bar of about 32 px showing "Your hand 0", the board gains the space, and other players see no change

#### Scenario: The table default
- **WHEN** the host sets the table's hand view to Collapse when empty, and Sam follows the table default
- **THEN** Sam's hand shows as a bar while it is empty and opens as soon as it holds a card

#### Scenario: My choice wins and is remembered
- **WHEN** Sam chooses Open as his hand view on a table whose default is Collapsed, then reloads the page
- **THEN** Sam's hand is open, and stays open after the reload, while other players follow the default

#### Scenario: Drop on a collapsed hand
- **WHEN** Dave carries a card over his collapsed hand bar
- **THEN** the hand row opens so the drop lens can choose a spot, the card lands there on release, and the hand folds back

#### Scenario: Cards arrive while collapsed
- **WHEN** the host deals 2 cards to Dave while Dave's hand is collapsed
- **THEN** Dave's hand opens for about 2.5 seconds showing them and folds back; a press inside it before then keeps it open until a press outside

### Requirement: Collapsible table header
A player SHALL be able to fold away the player chips and the area tabs with a button on the table's top line, and bring them back with the same button. The top line (back to the lobby, the table name, the mode, Undo and settings) SHALL stay, and so SHALL banners. Every player chip, the active player's included, SHALL fold away, so the board gets the most space. The choice SHALL be remembered on the player's device for that table and never shared.

#### Scenario: Fold away the header
- **WHEN** Dave taps Hide players and areas at a Solitaire table on a phone
- **THEN** the player chips and area tabs are gone, the top line with Back to lobby stays, and the board gains the space

#### Scenario: Turn-based table folded
- **WHEN** Dave folds away the header at a turn-based table and it is his turn
- **THEN** no player chips (his included, with Next) and no area tabs show until he taps Show players and areas

#### Scenario: Remembered
- **WHEN** Dave reloads the page after folding away the header
- **THEN** the player chips and area tabs stay folded away until he taps Show players and areas

### Requirement: Drop spot setting
A column, spread or hand zone SHALL have a Drop spot setting, Default, In place or Lens, offered when adding or editing it, shared with everyone and saved with setups. Default SHALL follow each player's own default.

#### Scenario: A setup's columns drop in place
- **WHEN** the host sets P1 to P7 to In place and saves the table as a setup, and another host applies it
- **THEN** P1 to P7 on the new table use In place dropping for every player

### Requirement: Face on arrival setting
A zone other than a counter zone or a hand SHALL have a Face on arrival setting, Default, Face up or Face down, offered when adding or editing it, shared with everyone and saved with setups. With Default, cards SHALL arrive as today: played out of a hand face up, otherwise keeping their face. With Face up or Face down, every card placed in the zone SHALL turn that way. Flip and turning the zone over SHALL still work afterwards.

#### Scenario: A face-down zone takes a card from a hand
- **WHEN** a player drags a card from their hand onto a pile whose Face on arrival is Face down
- **THEN** the card lies face down on the pile and nobody sees its face

#### Scenario: A face-up zone turns a card over
- **WHEN** a player moves a face-down card from a column onto a spread whose Face on arrival is Face up
- **THEN** the card lies face up in the spread

#### Scenario: Default keeps today's behaviour
- **WHEN** a player moves a face-down card from one column to a Default column, and plays a card from their hand onto the same column
- **THEN** the first card stays face down and the played card is face up

#### Scenario: Flip still works
- **WHEN** a player flips a card in a zone whose Face on arrival is Face down
- **THEN** the card turns face up and stays so until it is moved

#### Scenario: Saved with setups
- **WHEN** the host sets Crib to Face down, saves the table as a setup and another host applies it
- **THEN** Crib on the new table turns arriving cards face down, and the setup's own dealt cards keep the faces it records

### Requirement: Shuffle animation
When a pile is shuffled, or cut at random, every player SHALL see a short riffle over it (under a second): two halves slide apart, lean in and drop back in alternating, then square up, drawn as copies of the pile's top card. Other players SHALL also see the shuffler's name over the pile in their color. With reduced motion on, there SHALL be no movement, only the name. The animation SHALL not block taps or change the pile.

#### Scenario: Shuffle the draw pile
- **WHEN** Dave shuffles Draw
- **THEN** Dave and Sally see a riffle over Draw that ends within a second, and Sally also sees "Dave" over it in Dave's color

#### Scenario: Reduced motion
- **WHEN** Sally has reduced motion on and Dave shuffles Draw
- **THEN** Sally sees no riffle, only "Dave" over Draw

#### Scenario: Taps still work
- **WHEN** a player taps Draw while its riffle plays
- **THEN** Draw's actions open as usual

### Requirement: Draw count
A pile's Draw action SHALL draw a count shown on the button ("Draw 2"): a tap draws that many from the top into the player's hand (fewer if the pile runs out). Holding the button SHALL open a picker (1 to 20, and Use table default) that sets the count without drawing. A picked count SHALL be remembered on the device per table and per player; otherwise the table's Default draw count (host, in Table settings) SHALL apply, or 1.

#### Scenario: Draw the count
- **WHEN** Sam's draw count is 2 and Sam taps Draw 2 on a pile of 74
- **THEN** two cards from the top are in Sam's hand and the pile holds 72

#### Scenario: Set the count by holding
- **WHEN** Sam holds Draw 1 and picks 3
- **THEN** the button reads Draw 3 and nothing is drawn

#### Scenario: Remembered per table and player
- **WHEN** Sam set 3 at Dave's Table and Dave plays on the same phone, and Sam later opens a new table
- **THEN** Dave's button reads the table default, Sam's reads 3 at Dave's Table, and Sam's reads the new table's default there

#### Scenario: Table default
- **WHEN** the host sets Default draw count to 2 and Lee has never picked a count
- **THEN** Lee's button reads Draw 2

#### Scenario: Back to the default
- **WHEN** Sam, with 3 picked, chooses Use table default (2)
- **THEN** Sam's button reads Draw 2 and follows later changes to the default

### Requirement: Log highlights plays and turn changes
The Log panel SHALL mark each play (cards moved from the player's own hand to a non-hand zone) with a distinct PLAYED tag showing how many cards that entry played and how many that player has played since the last turn change. Turn-change entries SHALL be drawn as full-width dividers, and the running counts SHALL restart after each divider.

#### Scenario: Plays within a turn
- **WHEN** in turn-based mode it becomes Sam's turn and Sam plays one card, then two cards
- **THEN** the log shows a "Sam's turn" divider, then a PLAYED tag reading 1 this turn, then a PLAYED ×2 tag reading 3 this turn

#### Scenario: Turn handed over by chip hold
- **WHEN** Sam presses and holds Dave's chip, chooses Make it Dave's turn, and Dave plays a card
- **THEN** the log shows a "Sam gave the turn to Dave" divider and Dave's PLAYED tag reads 1 this turn

#### Scenario: Real-time table
- **WHEN** the table is in real-time mode and a player plays cards
- **THEN** the entries show PLAYED tags with the number of cards each played, and no turn dividers or running counts appear

### Requirement: Log tags moves apart from plays
The Log panel SHALL mark each card move that does not come from the player's own hand, including moves from several zones at once, with a MOVED tag visibly quieter than the PLAYED tag, showing the number of cards when more than one. Moves SHALL NOT count toward a player's plays this turn. Took, passed and rearranged-hand entries and non-move actions SHALL carry no tag.

#### Scenario: Move from a table zone
- **WHEN** Dave moves a card from his P1 zone to his P3 zone
- **THEN** the entry carries a MOVED tag and no "this turn" count

#### Scenario: Several cards from the table
- **WHEN** Sam moves two cards from Table to Discard
- **THEN** the entry carries a MOVED ×2 tag

#### Scenario: A play stays a play
- **WHEN** Dave plays a card from his hand to his P6 zone after a turn change
- **THEN** the entry carries the PLAYED tag and "1 this turn", not MOVED

#### Scenario: Other actions
- **WHEN** a player rotates a card or takes a card from another player's hand
- **THEN** the entry carries no tag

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

### Requirement: Stand-ins for places off screen
A card moving to or from a place not on the player's screen SHALL fly from or to a stand-in: another player's hand is that player's chip, and a zone in another area is that area's tab. When no stand-in is visible, only the outline and name SHALL show at the visible end.

#### Scenario: Sam plays from his hand
- **WHEN** Sam plays a card from his hand onto Table
- **THEN** Dave sees the card fly from Sam's chip to Table

#### Scenario: A card goes to another area
- **WHEN** Sam moves a card from Table into a zone in the Public area while Dave views Main
- **THEN** Dave sees the card fly from Table to the Public tab

### Requirement: One's own moves
A player's own dragged cards SHALL NOT fly again after the drop. Their moves made without dragging (Move sheet, Draw, Deal, Take) SHALL slide the same way, without a name.

#### Scenario: Draw with the button
- **WHEN** Dave presses Draw on the draw pile
- **THEN** the card slides from the pile into his hand, with no name shown

### Requirement: Point out cards
A seated player with cards selected SHALL be able to point them out with a Point button in the selection bar. Every player who can see those cards SHALL see them pulse for about 3 seconds with a ring in the pointer's seat color and the pointer's name near the first card; face-down cards pulse as backs and their faces stay hidden. The selection SHALL stay as it was. Pointing SHALL NOT be saved or logged and SHALL be limited to once a second per player.

#### Scenario: Dave points at a card on Table
- **WHEN** Dave selects a card on Table and taps Point
- **THEN** Sam and Kim see that card pulse with a ring in Dave's color and "Dave" beside it, and the table log is unchanged

#### Scenario: Too fast
- **WHEN** Dave points twice within a second
- **THEN** only the first point is shown

### Requirement: Point out a zone
A seated player SHALL be able to point out a whole zone with Point out in the zone's actions sheet (see Every zone opens an actions sheet). Everyone who can see the zone SHALL see its border pulse in the pointer's color with their name.

#### Scenario: Look at Discard
- **WHEN** Dave opens Discard's action sheet and taps Point out
- **THEN** Sam sees Discard's border pulse in Dave's color with "Dave"

#### Scenario: An overlapped column
- **WHEN** Dave taps P3's header in his overlapped P1–P7, which brings P3 to the front, then taps it again and chooses Point out in its sheet
- **THEN** Sam sees Dave's P3 pulse with "Dave"

### Requirement: Pointing at things off screen
A player who cannot see a pointed card or zone SHALL see the tab of an area that shows it, or the chip of the player whose hand or side holds it, pulse with a short note naming the pointer. Pointing at cards in one's own hand SHALL pulse them, as card backs, only for players viewing that player's side; everyone else SHALL see the pointer's chip pulse.

#### Scenario: A card in another area
- **WHEN** Dave points at a card in the Public area while Sam views Main
- **THEN** Sam sees the Public tab pulse and "Dave points at a card in Public"

#### Scenario: A card in my hand
- **WHEN** Dave points at the third card of his hand while Sam views Dave's side and Kim views her own
- **THEN** Sam sees the third card back in Dave's hand pulse, and Kim sees Dave's chip pulse

### Requirement: The selection toolbar's More menu
The selection toolbar SHALL show the selection's actions on the bar itself, in this order: Info (one card), Point, Flip, Rotate (an eighth turn, 45° clockwise), Reverse (one zone only) and Paint (a toggle showing whether it is on), with the count at the start and Clear at the end. No menu SHALL float over the cards. Acting, or toggling Paint, SHALL keep the bar as it is, so an action can be repeated.

#### Scenario: Rotate twice
- **WHEN** a player selects a card on a phone, taps More… until Rotate shows, and taps Rotate twice
- **THEN** the card has turned half a turn and Rotate is still on the bar

#### Scenario: Paint stays open
- **WHEN** a player shows Paint on the bar and turns it off
- **THEN** Paint shows off and stays on the bar

#### Scenario: Nothing hidden
- **WHEN** a player selects a card in their hand and shows Flip on the bar
- **THEN** no menu covers the hand

#### Scenario: Cards in another player's hand
- **WHEN** a player selects a card back in another player's hand
- **THEN** the toolbar offers Point, Paint and Clear, and no Flip, Rotate or Reverse

### Requirement: The selection survives Flip, Rotate and Reverse
Cards a player has selected SHALL stay selected after that player flips, rotates or reverses them, including cards that become hidden from them (turned face down on a shared zone). Other players SHALL NOT be able to follow those hidden cards because of this, and moves, shuffles, cuts and deals SHALL keep hiding which hidden card is which from everyone.

#### Scenario: Flip and back
- **WHEN** a player selects a face-up card on the Table, shows Flip on the bar, taps Flip and then Flip again
- **THEN** the card is face down after the first tap and face up after the second, selected throughout, with Flip still on the bar

#### Scenario: Others cannot follow
- **WHEN** Alex turns a selected Table card face down
- **THEN** Sam's view of that card changes as it does today, and Sam is told nothing that links it to the face-up card it was

### Requirement: The selection toolbar pages its actions
When the selection toolbar's actions don't all fit on one line, the bar SHALL show as many as fit and a More… button, just before Clear, that moves to the next page, going back to the first page after the last. When they all fit, there SHALL be no More…. The bar SHALL go back to its first page when the selection clears.

#### Scenario: More… goes round
- **WHEN** a player on a phone keeps tapping More…
- **THEN** each action shows on one page, and after the last page the first page shows again

#### Scenario: Room for everything
- **WHEN** a player selects a card on a wide screen
- **THEN** every action shows on the bar and there is no More…

### Requirement: Show and Hide on the selection toolbar
When every selected card is in the player's own hand, the selection toolbar SHALL offer Show, when any of them isn't shown to everyone, which shows them all to everyone, and Hide, when any of them is shown, which stops showing them all. Show and Hide SHALL come after Point among the toolbar's actions.

#### Scenario: Show two, hide them
- **WHEN** Dave selects two cards in his hand, taps Show, then taps Hide
- **THEN** Sam sees both faces after Show and only backs after Hide, and the cards stay selected

#### Scenario: Not for other cards
- **WHEN** Dave selects a card on the Table, or a card in his hand together with one on the Table
- **THEN** the toolbar offers neither Show nor Hide

### Requirement: Show markers
Each player SHALL be able to turn Show markers on or off from Info's ring. It SHALL be off by default, affect only that player's screen, and be remembered on their device. On, every card SHALL show its badge as described in Who played a card.

#### Scenario: Turn markers on
- **WHEN** Dave turns Show markers on
- **THEN** every card another player placed shows its badge until Dave turns it off, also after a reload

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

### Requirement: Snap setting
A free zone SHALL have a Snap setting, Default, Off, Cards or Cards and grid, offered when adding or editing it, shared with everyone and saved with setups. Default SHALL follow each player's own Snap to cards (on unless changed) and Snap to grid (off unless changed) switches, remembered on their device and offered in the Align panel and in Settings.

#### Scenario: A setup snaps to the grid
- **WHEN** the host sets Pyramid's Snap to Cards and grid and saves the table as a setup, and another host applies it
- **THEN** Pyramid on the new table snaps to cards and the grid for every player

#### Scenario: Default follows the player
- **WHEN** Pyramid's Snap is Default, Dave turns Snap to grid on, and Kim leaves hers off
- **THEN** Dave's drops in Pyramid snap to the grid and Kim's do not

### Requirement: Free zones grow to fit
A free zone SHALL be at least 190px tall and otherwise as tall as its lowest card plus half a card of spare room, growing as cards are placed lower and shrinking as they leave. Its width SHALL stay within the screen. Every player SHALL see the cards at the same heights.

#### Scenario: Building downwards
- **WHEN** a player places a card below the bottom of a free zone
- **THEN** the zone grows so the card and half a card of space below it fit

#### Scenario: Shrinking back
- **WHEN** the lowest card leaves a grown free zone
- **THEN** the zone shrinks to fit the remaining cards, never below 190px

### Requirement: Stacking a group on a pile
When several cards land on a pile, the card drawn on top where they came from SHALL end on top, the rest following in the same overlap order: a hand's, spread's or column's last card first, a free zone's frontmost first, a pile's top card first.

#### Scenario: Gathering a hand onto a pile
- **WHEN** Dave selects his whole hand, 7♠ on the left through A♦ and 8♦ on the right, and drops it on the Stock
- **THEN** the Stock's top card is 8♦, then A♦, and 7♠ is the lowest of the moved cards

#### Scenario: Pile to pile keeps its order
- **WHEN** a player moves the top three cards of one pile onto another pile
- **THEN** the card that was on top is on top of the other pile, with the other two under it in their order

### Requirement: Going back to a log entry
Any seated player SHALL be able to tap one of the log entries for the 50 most recent table changes and, after confirming on a sheet listing the actions it undoes, return the table to how it was right after that entry. Everyone SHALL be told and the log SHALL record it. Seats, the log and area locks SHALL stay. It SHALL NOT go back past a seat joining or leaving or a deck loaded or removed. Its player SHALL be able to undo it.

#### Scenario: Going back three actions
- **WHEN** Dave taps the log entry "Dave flipped the Stock's top", after which Sam drew a card, Dave moved 6♦ to Pyramid and Sam moved a card to the Discard
- **THEN** a sheet asks "Go back to here?" and lists those three actions, and on Go back the table is as it was right after the flip

#### Scenario: Everyone is told
- **WHEN** Dave goes back three actions
- **THEN** Sam sees a notice that Dave went back, and the log says Dave went back to "Dave flipped the Stock's top", undoing 3 actions

#### Scenario: Cancel
- **WHEN** Dave taps a log entry and chooses Cancel
- **THEN** nothing changes and nobody is told

#### Scenario: Undoing it
- **WHEN** Dave goes back and taps Undo within 10 seconds, before anyone acts
- **THEN** the table is as it was before he went back

#### Scenario: Only the last 50
- **WHEN** the table has had 80 changes
- **THEN** only the entries for the 50 most recent can be tapped to go back

#### Scenario: A seat change is a limit
- **WHEN** Kim took a seat after the flip
- **THEN** the flip's entry cannot be tapped to go back, and the entries from Kim's seat change onwards can

### Requirement: Every zone opens an actions sheet
Tapping a pile, or the header of any other zone outside Edit mode, SHALL open that zone's actions sheet; no zone SHALL open a small menu over the cards. For a column in an overlapped group, whose header's first tap brings it to the front, the sheet SHALL open when the header of the column already in front is tapped. A player's own hand header SHALL NOT open one. Spectators SHALL get a sheet only for a pile, offering Top card info.

#### Scenario: A spread's sheet
- **WHEN** Dave taps Captured's name
- **THEN** a sheet titled "Captured · 7" opens from the bottom with Point out, Select all, Gather all cards here, All face up, All face down and Shuffle, and no Draw, Deal or Turn over

#### Scenario: An overlapped column
- **WHEN** Dave taps P3's header in his overlapped P1–P7, which brings P3 to the front, then taps it again
- **THEN** P3's actions sheet opens

### Requirement: Actions by kind of zone
Every zone's sheet SHALL offer Point out. Piles, spreads, columns and free zones SHALL also offer Show (when holding cards the player cannot see), Select all, Gather all cards here (and per deck with two or more decks), All face up and All face down; piles, spreads and columns SHALL offer Shuffle. Only piles SHALL offer Draw, Deal, Turn over, Flip top card and Top card info. Counter and text zones SHALL offer only Point out.

#### Scenario: A free zone
- **WHEN** Dave opens the Pyramid free zone's sheet
- **THEN** it offers Select all and All face up, and no Shuffle

#### Scenario: Select all from a column
- **WHEN** Dave opens P2's sheet and chooses Select all
- **THEN** every card in P2 is added to his selection and the sheet closes

#### Scenario: A text zone
- **WHEN** Dave taps a text zone's name
- **THEN** its sheet offers only Point out

### Requirement: Info's ring opens in the middle
Info's Leave table button SHALL sit centred across the Info panel, with its hint on its own centred line below it. Its ring of Decks, Settings and Show or Hide markers SHALL open centred across the screen, raised clear above the button and the finger.

#### Scenario: Centred on a phone
- **WHEN** Dave opens Info on a phone, presses Leave table and slides
- **THEN** the button sits in the middle of the panel, its hint below it, and the ring opens centred straight above it

### Requirement: Deal pins
The Deal sheet SHALL offer a pin on Cards each and on Face. A pinned field SHALL open at the value the player last dealt with from that pile, and dealing SHALL update it; an unpinned field SHALL open at its default (1 card, face down). To SHALL NOT be pinned. Pins SHALL be kept on the player's device, for each pile of each table.

#### Scenario: Pin a count
- **WHEN** Dave pins Cards each, sets 5 and deals from Loot
- **THEN** the next time he opens Deal on Loot, Cards each is 5 and still pinned

#### Scenario: Pin face up
- **WHEN** Dave pins Face, chooses Face up and deals
- **THEN** Deal on that pile opens with Face up, and Cards each is back at 1 if not pinned

#### Scenario: Unpinned fields reset
- **WHEN** Dave deals 3 face up from Loot without pinning anything
- **THEN** the next Deal on Loot opens at 1 card, face down, to everyone

#### Scenario: Per pile and per device
- **WHEN** Dave has pinned 5 on Loot
- **THEN** Deal on Discard opens at 1, and Juventa's Deal on Loot opens at her own settings

### Requirement: Flying cards show their real backs
A card flying between places SHALL show the back set for that card or its deck whenever it shows a back, whether it starts on screen or at a stand-in (a player's chip, an area's tab). The generic striped back SHALL appear only for a card with no back image.

#### Scenario: Gather from other hands
- **WHEN** Dave gathers all Loot cards into the Loot pile and some were in Juventa's hand
- **THEN** Dave sees those cards fly from Juventa's chip showing the Loot deck's back

#### Scenario: Deal to another player
- **WHEN** Dave deals from Loot to Juventa
- **THEN** Dave sees the cards fly to Juventa's chip showing the Loot deck's back

### Requirement: Card flight look
Each player's Card flights setting SHALL decide how flying cards look on their screen. With Landing look (the default), a card SHALL fly as it will look to that player where it lands. With Flip mid-flight, a card SHALL start as it looked where it was (its back when starting from a stand-in) and flip halfway to its landing look. Reduced motion SHALL keep cards from flying, as before.

#### Scenario: Landing look into a face-down pile
- **WHEN** Dave, with Landing look, gathers his face-up hand cards into the face-down Loot pile
- **THEN** every card flies showing the Loot back

#### Scenario: Flip mid-flight into a face-down pile
- **WHEN** Dave, with Flip mid-flight, gathers his face-up hand cards into the face-down Loot pile
- **THEN** each card starts face up and flips to the Loot back halfway

#### Scenario: Drawing into one's hand
- **WHEN** Dave, with either look, draws a card from the face-down Loot pile into his hand
- **THEN** the card ends its flight showing its face

### Requirement: Info's button follows its ring
Info's main button SHALL follow its ring as described in The dial button follows its ring: dialling or tapping Decks, Settings or Show or Hide markers SHALL make the button read and do that, and closing Info SHALL return it to Leave table. Leave table SHALL ask before leaving whether it is run from the button or the ring.

#### Scenario: Settings on the button
- **WHEN** Dave dials to Settings and taps outside the ring
- **THEN** the button reads "Settings", and tapping it opens Settings

#### Scenario: Back to Leave table
- **WHEN** the button reads "Settings" and Dave closes Info and opens it again
- **THEN** the button reads "Leave table"

### Requirement: Place markers
A seated player SHALL be able to choose where player markers sit on the cards of a deck: Place marker in full view's ring shows a sample marker on the card that they can drag, or move by tapping a spot, then Save, Cancel or Reset to the top-left corner. The marker SHALL stay inside the card. Saving SHALL set the spot for every card of that deck, for everyone at the table and at every card size, and SHALL be logged. Each deck SHALL keep its own spot.

#### Scenario: Drag the marker
- **WHEN** Dave chooses Place marker on a Loot card, drags the sample marker to the bottom-left corner and saves
- **THEN** markers on every Loot card sit at the bottom-left for Dave and Juventa, and the log reads "Dave moved the Loot markers"

#### Scenario: Tap a spot
- **WHEN** Dave chooses Place marker and taps near the card's right edge
- **THEN** the sample marker moves there, kept fully inside the card

#### Scenario: Cancel
- **WHEN** Dave moves the sample marker and taps Cancel
- **THEN** the Loot markers stay where they were and nothing is logged

#### Scenario: Reset
- **WHEN** the Loot markers sit at the bottom-left and Dave chooses Place marker, Reset to corner, then Save
- **THEN** the Loot markers are back at the top-left corner

#### Scenario: Another deck
- **WHEN** the Loot markers have been moved
- **THEN** markers on cards of another deck at the table stay in their own spot
