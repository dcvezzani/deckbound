# Deckbound

A simpler, more intuitive virtual card table for playing any card game with friends. It's the successor to [`thirsty_bottle`](https://github.com/dcvezzani/thirsty_bottle), which stays as it is.

Like the original, Deckbound has no game rules. The server shuffles, deals and keeps hidden cards hidden, and the players do the rest, just like at a real table. Deckbound keeps most of what `thirsty_bottle` can do, but with **fewer concepts and one consistent gesture**.

## Design principles

1. **One gesture for moving cards: drag, hold to open, release to drop.** It works the same everywhere, at every level.
2. **Everything about a player lives on their chip.** Their hand, their turn and giving them cards all start from the player chips at the top of the table.
3. **Trust over permission.** Players don't ask each other for permission. Everything sensitive is visible to everyone, which discourages cheating.
4. **A table can have several areas.** Not everything has to be on screen at once.
5. **Your hand is always with you.** It stays docked at the bottom whichever area you're looking at.

## Core concepts

| Concept | What it is |
| --- | --- |
| **Table** | A game in progress: seated players, their hands, and one or more areas. |
| **Area** | A named screen of zones, such as "Main" or "Characters". A table has at least one. |
| **Zone** | Something placed in an area. Card zones are a **pile** (stacked) or a **spread** (cards side by side). A **counter zone** holds counters (see [Counters and notes](#counters-and-notes)). Zones can belong to the table or to each player (for example P1 to P7). |
| **Hand** | A player's private cards. Docked at the bottom of that player's screen. |
| **Player chip** | One per seated player, along the top of the table. Shows their name, card count, and whose turn it is. |
| **Area map** | A bird's-eye view of every area on the table, shown as small previews. |
| **Setup** | A saved table layout (areas, zones, decks, the deal, counters) that can be applied in one step. |

## Areas

A table is made of one or more **areas**. For example, a game of Monopoly Deal (Harry Potter edition):

- **Main**: the draw pile, the discard pile, the players' public zones (P1 to P7) and the scores. This is where you spend most of your time.
- **Characters**: reference cards you only look at now and then.

Moving between areas:

- **Swipe** left or right on the table, or **tap** an area's tab in the area bar under the player chips.
- Tap the **area map** button to see every area at once, then tap one to go there.
- Your **hand stays docked** at the bottom whichever area you're looking at.

At the table, the host can add, rename, reorder and remove areas, and edit each area's zones: add and remove zones, and change their placement (order, row breaks, width, color). A table's areas can be saved as a [setup](#saved-setups).

## Moving cards: drag + hold

There is one rule: **drag a card, hold over a target to open it, release to drop.**

1. **Drag** a card (or a selection of cards) from your hand or a zone.
2. **Hold over a zone** in the current area. The zone expands to show its cards so you can choose an exact spot. Release to drop it there. Releasing over a zone without holding drops the card on top (pile) or at the end (spread).
3. **Hold over the area map button.** The area map opens, showing every area.
4. **Hold over an area** in the map. That area opens full-size.
5. **Hold over a zone** in that area and drop, exactly as in step 2.
6. **Hold over a player chip** to give the card to that player's hand.
7. **Cancel** by dropping the card back where it came from, or anywhere that isn't a target.

Every level works the same way: holding opens the next level down (map, then area, then zone, then position), and releasing drops. A brief highlight and a light vibration (where supported) confirm that a hold opened something.

## Player chips

The chips along the top of the table are the one place for everything about a player.

| Action | What happens |
| --- | --- |
| **Tap another player's chip** | Opens their panel: their hand as card backs, a **Show** button, and **Make it their turn** (in turn-based mode). |
| **Tap your own chip** | Opens your panel, with a big **I'm done** button. |
| **Drag a card onto a chip and hold** | Gives the card to that player (see [drag + hold](#moving-cards-drag--hold)). |

### Seeing other players' hands

- Every player's hand is shown as **card backs** by default, with the card count on their chip.
- Tap **Show** in a player's panel to see the faces of their cards. **No permission is needed.**
- While you're looking, **every player is notified**: a banner such as "Dave is viewing Sally's hand" stays up until Dave closes it. The event is also recorded in the table log.
- The player whose hand is being viewed sees an indicator on their own hand.

Show reveals the cards **only to the player who tapped it**. Everyone else still sees card backs, so it's never like laying a hand face up on the table. Each player who wants to look taps Show for themselves, and each one is announced.

Making viewing visible to everyone is enough to discourage cheating, and it removes the request, approve and expire steps that `thirsty_bottle` needed.

### Seeing face-down cards in zones

Face-down cards in a zone (for example the draw pile) work the same way:

- Tap the zone to open its panel, then tap **Show** to see the faces of its face-down cards. **No permission is needed.**
- Only you see them. The cards stay face down for everyone else.
- **Every player is notified**: a banner such as "Dave is viewing the Draw pile" stays up until Dave closes it, and the event is recorded in the table log.

## Turns

A table plays in one of two modes, and anyone can switch between them at any time by tapping the mode badge in the header (with a confirmation).

- **Real-time**: anyone can act at any moment.
- **Turn-based**: one player's turn at a time, in seat order.

In turn-based mode:

- **Everyone can see whose turn it is.** That player's chip is highlighted, and a banner says "Sally's turn".
- **Ending your turn is explicit.** Tap your own chip, then **I'm done**. The turn passes to the next player in seat order, and everyone sees it change.
- **Anyone can change whose turn it is, at any time.** Tap that player's chip, then **Make it their turn**. A confirmation asks "Make it Sally's turn? It's Fred's turn now." When confirmed, everyone is notified and it's recorded in the table log.

## Shared phone

Several people can share one phone at a table, alongside players on their own phones (as in `thirsty_bottle`):

- The host adds **guest players** who play on the shared phone.
- The phone acts as **one person at a time**, so no one sees another person's hand.
- When it's someone else's turn on the phone, a **cover screen** says "Pass the phone to Sally". Sally taps to continue and sees her own hand.
- While a remote player has the turn, the phone shows a waiting cover so no hand is left visible.
- In real-time mode, the people on the phone switch between themselves from the cover screen.

## Counters and notes

Counters are no longer a separate panel. They live in a **counter zone**, which is placed in an area like any other zone:

- A counter zone holds one or more counters, each with a label, a value and **−** / **+** buttons.
- A counter can be **per player** (for example one "Score" counter for every seated player) or a single shared counter (for example "Round").
- The same counter zone can appear in **more than one area**: it's the same counters, not a copy, so a change shows everywhere.
- Counter zones are saved in setups like other zones.

Shared **notes** stay available to everyone at the table.

## Saved setups

A setup records how a table is set up for a game, so it can be applied in one step for however many players are seated. Setups now support **multiple areas**.

- **Save the current table as a setup.** It records every area, with its zones and their placement, the counter zones, each loaded deck as a deck slot, and how many cards each zone and hand gets dealt (face down and face up).
- **The setup editor** has a tab for each area. In each area you can add, remove and reorder zones and set their placement, kind (pile, spread, counters), owner (table or per player) and deal. The editor also covers the player range, deck slots and the fixed-deal option.
- **Drafts and versions:** edits stay a draft until saved, and each save creates a new version.
- **Applying a setup:** choose the decks for each deck slot (or keep the defaults). A fresh deal is shuffled each time unless the setup records a fixed deal.
- Setups can be shared like decks.

## Chat

- **Lobby chat** reaches everyone online, and stays available from inside any table.
- **Room chat** is only for the people at a table.
- Separate unread indicators, message history, system messages (such as joins and leaves), and mute.

## Decks and images

Kept from `thirsty_bottle`:

- **Deck editor:** card fronts and backs, copy counts, free-form metadata and descriptive abilities. Drafts and saved **versions**.
- **Sharing:** share a deck by link, **publish it to the public gallery**, or clone anyone's public deck. Import and export (.zip / .json).
- **Reporting and admin:** anyone can report a public deck. Reported decks are hidden from the gallery until an admin reviews them.
- **Image library:** a private library of images, imported singly or in bulk, used for card fronts, backs and deck backs, or to create cards directly.
- **Built-in decks:** the standard decks ship with the app.

## Table actions

- Seat: join, leave, watch.
- Cards: move (drag + hold), flip, shuffle a pile, draw, deal to every player, gather all cards back into a deck, reset the table.
- Show: see another player's hand, or the face-down cards in a zone, privately (everyone is notified).
- Turns: switch mode, I'm done, make it someone's turn (with confirmation).
- Areas and zones: add, rename, reorder, remove, and edit placement (host).
- Counters: add, change, remove.
- Setups: save the table as a setup, apply a setup.

## Left out

These exist in `thirsty_bottle` and are deliberately left out of Deckbound. Add them back only if people miss them.

- Scrubbing, paint-select, the loupe and the lenses (replaced by drag + hold)
- Hand-view requests with approval and expiry, and peek/unpeek (replaced by Show + notify)
- Card rotation, reverse order, free-form areas

## Carried over from `thirsty_bottle`

Most of the server side comes over largely as it is:

- **Fair play**: the server shuffles with a secure RNG and never sends a client a card it can't see (`shared/src/visibility.ts`, `server/src/projection.ts`).
- **The core of the reducer** with its tests, adapted for areas, counter zones and the simpler hand viewing.
- **Decks, images, setups, chat, players and persistence** (`server/src/decks.ts`, `deckio.ts`, `images.ts`, `library.ts`, `setups.ts`, `chat.ts`, `players.ts`, `db.ts`), adapted where setups gain areas.
- **The deck file format** and the built-in decks.
- **Tooling**: npm workspaces (`shared`, `server`, `client`), Vitest, Playwright, CI and the Fly.io deploy.

The client is where most of the simplification happens, so it will be largely rewritten.

## Open questions

1. **Selecting several cards:** tap to select and then drag the whole selection, or drag one card at a time to start?
2. **Area map on a phone:** a full-screen overlay while dragging, or a strip of small previews along the top edge?
3. **Who can edit areas at the table:** only the host, or anyone?
4. **I'm done in real-time mode:** should it put a ✓ on your chip (for example to show you've finished a round), or only exist in turn-based mode?
5. **Async turns and pass-and-play:** `thirsty_bottle` also supports turns spread over days and passing one phone around for a whole game. Keep these, or does shared phone cover what you need?
6. **Notes:** keep them as a single shared notes panel, or make them a zone type too, like counters?
