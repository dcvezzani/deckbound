# Deckbound

A simpler, more intuitive virtual card table for playing any card game with friends. It's the successor to [`thirsty_bottle`](https://github.com/dcvezzani/thirsty_bottle), which stays as it is.

Like the original, Deckbound has no game rules. The server shuffles, deals and keeps hidden cards hidden, and the players do the rest, just like at a real table. Deckbound keeps most of what `thirsty_bottle` can do, but with **fewer concepts and one consistent gesture**.

## Design principles

1. **One gesture for moving cards: drag, hold to open, release to drop.** It works the same everywhere, at every level.
2. **The player chips are how you get around.** Tap a chip to see the table from that player's side; hold a chip to run turns.
3. **Trust over permission.** Players don't ask each other for permission. Everything sensitive is visible to everyone, which discourages cheating.
4. **A table can have several areas.** Not everything has to be on screen at once.
5. **Your hand is always with you.** It stays docked at the bottom whichever area or player view you're looking at.

## Core concepts

| Concept | What it is |
| --- | --- |
| **Table** | A game in progress: seated players, their hands, and one or more areas. |
| **Area** | A named screen of zones, such as "Main" or "Characters". A table has at least one. |
| **Zone** | Something placed in an area. Card zones are a **pile** (stacked), a **spread** (cards side by side), a **column** (cards cascading downward) or **free** (cards placed anywhere inside the zone, like scattering cards on a real table). A **counter zone** holds counters (see [Counters and notes](#counters-and-notes)). Zones can belong to the table or to each player (for example P1 to P7). |
| **Hand** | A player's private cards. Your own hand is docked at the bottom of your screen. |
| **Player chip** | One per seated player, along the top of the table. Shows their name, card count, and whose turn it is. |
| **Player view** | The table as one player sees it: the shared zones plus that player's own zones and hand. |
| **Area map** | A full-screen, bird's-eye view of every area on the table, shown as small previews. |
| **Setup** | A saved table layout (areas, zones, decks, the deal, counters) that can be applied in one step. |

## Areas

A table is made of one or more **areas**. For example, a game of Monopoly Deal (Harry Potter edition):

- **Main**: the draw pile, the discard pile, the players' public zones (P1 to P7) and the scores. This is where you spend most of your time.
- **Characters**: reference cards you only look at now and then.

Moving between areas:

- **Swipe** left or right on the table, or **tap** an area's tab in the area bar under the player chips.
- Tap the **area map** button to see every area at once, then tap one to go there.
- Your **hand stays docked** at the bottom whichever area you're looking at.

### Editing areas

- **Anyone** at the table can add, rename, reorder and remove areas, and edit an area's zones: add and remove zones, and change their kind and placement (order, row breaks, width, color).
- **Only one person can edit an area at a time.** While Fred is editing Main, Main is locked for everyone else and shows "Fred is editing". Other areas can still be edited by others.
- **Edits are announced loudly to everyone**: a banner when someone starts editing ("Fred is editing Main"), a notice for each change ("Fred added the zone Bank to Main"), and every change recorded in the table log.
- A table's areas can be saved as a [setup](#saved-setups).

## Handling cards

### Previewing and selecting

- **Scrub:** slide your finger along a hand or spread to preview cards. The **loupe** shows the card under your finger at a readable size.
- **Select:** tap a card to select it, and tap more cards to add them.
- **Paint-select:** once at least one card in a zone is selected, scrubbing in that zone paints the selection. A scrub that starts on an unselected card selects every card it passes over; one that starts on a selected card deselects them. When nothing is selected, scrubbing only previews.
- **Move the selection:** drag any selected card and the whole selection comes with it.
- **Rotate** a card (for example to show it's been used), and **reverse the order** of cards in a zone or a selection.
- **Flip** cards face up or face down.

### Moving cards: drag + hold

There is one rule: **drag a card, hold over a target to open it, release to drop.**

1. **Drag** a card (or your selection) from your hand or a zone.
2. **Hold over a zone** in the current area. The zone expands to show its cards. **Scrub** along it to find the exact spot: the **lens** magnifies the cards around your finger and shows where the card will land. Release to drop it there. Releasing over a zone without holding drops the card on top (pile) or at the end (spread or column).
3. **Hold in the top-left or top-right corner** of the area. The **area map** opens full-screen, showing every area.
4. **Hold over an area** in the map. That area opens full-size.
5. **Hold over a zone** in that area and drop, exactly as in step 2.
6. **Hold over a player chip** to give the card to that player's hand.
7. **Cancel** by dropping the card back where it came from, or anywhere that isn't a target.

While dragging, holding near the **top or bottom edge** of the screen (away from the corners) scrolls a long area.

Every level works the same way: holding opens the next level down (map, then area, then zone, then position), and releasing drops. A brief highlight and a light vibration (where supported) confirm that a hold opened something.

## Player chips

The chips along the top of the table show who's playing, how many cards each player holds, and whose turn it is.

| Action | What happens |
| --- | --- |
| **Tap a player's chip** | Switches to that player's view of the table (see below). |
| **Tap your own chip** | Returns to your own view. |
| **Hold a player's chip** | In turn-based mode: **Make it their turn** (with a confirmation). On your own chip: **I'm done**. |
| **Drag a card onto a chip and hold** | Gives the card to that player (see [drag + hold](#moving-cards-drag--hold)). |

### Another player's view

Tapping Sally's chip shows the table the way Sally sees it: the shared zones, Sally's own zones (for example her P2 row), and **Sally's hand as card backs** with a **Show** button. Your own hand stays docked at the bottom, so you can still drag cards from it. A "Viewing Sally" label and your own chip highlighted as the way back make it clear whose view you're on.

### Seeing other players' hands

- Every player's hand is shown as **card backs** by default, with the card count on their chip.
- Tap **Show** in a player's view to see the faces of their cards. **No permission is needed.**
- Show reveals the cards **only to you**. Everyone else still sees card backs. Each player who wants to look taps Show for themselves.
- **Every player is notified**: a banner such as "Dave is viewing Sally's hand" stays up until Dave closes it, and the event is recorded in the table log.
- The player whose hand is being viewed sees an indicator on their own hand.

Making viewing visible to everyone is enough to discourage cheating, and it removes the request, approve and expire steps that `thirsty_bottle` needed.

### Seeing face-down cards in zones

Face-down cards in a zone (for example the draw pile) work the same way:

- Tap the zone to open its panel, then tap **Show** to see the faces of its face-down cards. **No permission is needed.**
- Only you see them. The cards stay face down for everyone else.
- **Every player is notified**: a banner such as "Dave is viewing the Draw pile" stays up until Dave closes it, and the event is recorded in the table log.

## Turns

A table plays in one of two modes, and anyone can switch between them at any time by tapping the mode badge in the header (with a confirmation).

- **Real-time**: there are no turns. Everyone can act at the same time.
- **Turn-based**: one player's turn at a time, in seat order.

In turn-based mode:

- **Everyone can see whose turn it is.** That player's chip is highlighted, and a banner says "Sally's turn".
- **Ending your turn is explicit.** When it's your turn, a **Next** button sits next to the turn banner: tap it and the turn passes to the next player in seat order. Holding your own chip and choosing **I'm done** does the same thing.
- **Anyone can change whose turn it is, at any time.** Hold that player's chip, then **Make it their turn**. A confirmation asks "Make it Sally's turn? It's Fred's turn now." When confirmed, everyone is notified and it's recorded in the table log.

### Async turns

Turn-based games can be spread over hours or days:

- Players can leave a turn-based table and come back later. Their seats and hands are kept.
- The turn can pass to a player who isn't connected. They see that it's their turn when they come back, and the lobby shows which of their tables are waiting on them.
- Turn-based tables that sit idle for a long time are closed.

## Shared phone

Several people can share one phone at a table, alongside players on their own phones. This also covers pass-and-play, where everyone shares one phone for a whole game.

- The host adds **guest players** who play on the shared phone.
- The phone acts as **one person at a time**, so no one sees another person's hand.
- When the turn passes to someone else on the phone, a **cover screen** says "Pass the phone to Sally". Sally taps to continue and sees her own hand.
- While a remote player has the turn, the phone shows a waiting cover so no hand is left visible.
- In real-time mode, the people on the phone switch between themselves from the cover screen.

## Counters and notes

Counters are no longer a separate panel. They live in a **counter zone**, which is placed in an area like any other zone:

- A counter zone holds one or more counters, each with a label, a value and **−** / **+** buttons.
- A counter can be **per player** (for example one "Score" counter for every seated player) or a single shared counter (for example "Round").
- The same counter zone can appear in **more than one area**: it's the same counters, not a copy, so a change shows everywhere.
- Counter zones are saved in setups like other zones.

**Notes** stay a single shared panel that everyone at the table can read and edit.

## Saved setups

A setup records how a table is set up for a game, so it can be applied in one step for however many players are seated. Setups now support **multiple areas**.

- **Save the current table as a setup.** It records every area, with its zones and their placement, the counter zones, each loaded deck as a deck slot, and how many cards each zone and hand gets dealt (face down and face up).
- **The setup editor** has a tab for each area. In each area you can add, remove and reorder zones and set their placement, kind (pile, spread, column, free, counters), owner (table or per player) and deal. The editor also covers the player range, deck slots and the fixed-deal option.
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
- **Reporting and admin:**
  - Anyone can report a public deck in the gallery (for example for offensive or copyrighted artwork), with an optional reason.
  - A reported deck is hidden from the gallery right away. Its owner can still use it, and is told it was reported and why.
  - **The owner can make it public again** whenever they choose. It reappears in the gallery, and can be reported again, which hides it again. This can repeat until the owner decides not to make it public.
  - An admin can review reports and restore a deck to the gallery or keep it hidden.
- **Image library:** a private library of images, imported singly or in bulk, used for card fronts, backs and deck backs, or to create cards directly.
- **Built-in decks:** the standard decks ship with the app.

## Table actions

- Seat: join, leave, watch.
- Cards: move (drag + hold), flip, rotate, reverse order, shuffle a pile, cut, draw, deal to every player, gather all cards back into a deck, reset the table.
- Show: see another player's hand, or the face-down cards in a zone, privately (everyone is notified).
- Turns: switch mode, Next / I'm done, make it someone's turn (with confirmation).
- Areas and zones: add, rename, reorder, remove, and edit placement (anyone, one editor per area at a time, announced to everyone).
- Counters: add, change, remove.
- Setups: save the table as a setup, apply a setup.

## Left out

These exist in `thirsty_bottle` and are deliberately left out of Deckbound. Add them back only if people miss them.

- Hand-view requests with approval and expiry, and peek/unpeek (replaced by Show + notify)

## Carried over from `thirsty_bottle`

Most of the server side comes over largely as it is:

- **Fair play**: the server shuffles with a secure RNG and never sends a client a card it can't see (`shared/src/visibility.ts`, `server/src/projection.ts`).
- **The core of the reducer** with its tests, adapted for areas, counter zones and the simpler hand viewing.
- **Decks, images, setups, chat, players and persistence** (`server/src/decks.ts`, `deckio.ts`, `images.ts`, `library.ts`, `setups.ts`, `chat.ts`, `players.ts`, `db.ts`), adapted where setups gain areas.
- **Scrub, paint-select, loupe, lens and edge scroll** behavior from the client, adapted to drag + hold.
- **The deck file format** and the built-in decks.
- **Tooling**: npm workspaces (`shared`, `server`, `client`), Vitest, Playwright, CI and the Fly.io deploy.

The rest of the client is where most of the simplification happens, so it will be largely rewritten.

## Open questions

None right now.

## Develop

Deckbound is a mobile-first web app (installable as a PWA) with a single Node.js server.

- `shared/`: protocol types, zod schemas, and the pure table reducer used by the server (and by the client for prediction)
- `server/`: Fastify + `ws` server, SQLite persistence, deck and image services
- `client/`: React + Vite web app
- `e2e/`: Playwright end-to-end tests
- `prototype/`: the clickable single-page prototype of the table
- `docs/`: deck manifest format and deployment
- `openspec/`: specifications and change proposals ([OpenSpec](https://github.com/Fission-AI/OpenSpec)); run its CLI with `npx openspec`, and its Claude skills live in `.agents/skills` (linked from `.claude/skills`)

Requires Node.js 22+ (see `.nvmrc`) and npm 10+.

```bash
npm install
```

```bash
npm run dev
```

`npm run dev` runs the server on port 3000 and the Vite dev server on port 5173. Open http://localhost:5173. Add `?newPlayer` to a URL to get another player in a new tab.

```bash
npm run build && npm start
```

serves everything on one port (default `3000`). `DATA_DIR` (default `./data`) holds the SQLite database and uploaded images.

```bash
npm test
```

```bash
npm run test:e2e
```

```bash
npm run lint
```

Deploys go to Fly.io through GitHub Actions; see [docs/deploy.md](docs/deploy.md).
