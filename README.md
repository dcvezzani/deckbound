# Deckbound

A simpler, more intuitive virtual card table for playing any card game with friends. It's the successor to [`thirsty_bottle`](https://github.com/dcvezzani/thirsty_bottle), which stays as it is.

Like the original, Deckbound has no game rules. The server shuffles, deals and keeps hidden cards hidden, and the players do the rest, just like at a real table. Deckbound tries to do this with **fewer concepts and one consistent gesture**.

## Design principles

1. **One gesture for moving cards: drag, hold to open, release to drop.** It works the same everywhere, at every level.
2. **Trust over permission.** Players don't ask each other for permission. Everything sensitive is visible to everyone, which discourages cheating.
3. **A table can have several areas.** Not everything has to be on screen at once.
4. **Your hand is always with you.** It stays docked at the bottom whichever area you're looking at.
5. **Leave features out until people ask for them.**

## Core concepts

| Concept | What it is |
| --- | --- |
| **Table** | A game in progress: seated players, their hands, and one or more areas. |
| **Area** | A named screen of zones, such as "Main" or "Characters". A table has at least one. |
| **Zone** | A place for cards inside an area: a **pile** (stacked) or a **spread** (cards side by side). Zones can belong to the table or to each player (for example P1 to P7, or each player's "Played" row). |
| **Hand** | A player's private cards. Docked at the bottom of that player's screen. |
| **Area map** | A bird's-eye view of every area on the table, shown as small previews. |

## Areas

A table is made of one or more **areas**. For example, a game of Monopoly Deal (Harry Potter edition):

- **Main**: the draw pile, the discard pile, and the players' public zones (P1 to P7). This is where you spend most of your time.
- **Characters**: reference cards you only look at now and then.

Moving between areas:

- **Swipe** left or right on the table, or **tap** an area's tab in the area bar under the player chips.
- Tap the **area map** button to see every area at once, then tap one to go there.
- Your **hand stays docked** at the bottom whichever area you're looking at.

The host can add, rename, reorder and remove areas, and add zones to an area.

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

## Seeing other players' hands

- Every player's hand is shown as **card backs** by default, with the card count on their player chip.
- Tap a player's chip to see their hand (backs only) and a **Show** button.
- Tap **Show** to see the faces of that player's cards. **No permission is needed.**
- While you're looking, **every player is notified**: a banner such as "Dave is viewing Sally's hand" stays up until Dave closes it. The event is also recorded in the table log.
- The player whose hand is being viewed sees an indicator on their own hand.

Making viewing visible to everyone is enough to discourage cheating, and it removes the request, approve and expire steps that `thirsty_bottle` needed.

## Table actions (first version)

- Seat: join, leave, watch.
- Cards: move (drag + hold), flip, shuffle a pile, draw, deal to every player, gather all cards back into a deck, reset the table.
- Hands: show another player's hand (with notification to everyone).
- Areas and zones: add, rename, reorder, remove (host).
- Decks: load one of the built-in decks or import a deck file (same format as `thirsty_bottle`).

## Left out for now

These exist in `thirsty_bottle` and are deliberately left out of Deckbound's first version. Add them back only if people miss them.

- Saved setups with versions and an editor
- Turn modes, async turns, pass-and-play, shared phone
- Hand-view requests with approval and expiry
- Scrubbing, paint-select, the loupe and the lenses (replaced by drag + hold)
- Card rotation, reverse order, free-form areas
- Chat, the public deck gallery, deck reporting and admin, deck versions, the image library
- Counters and notes

## Carried over from `thirsty_bottle`

- **Fair play**: the server shuffles with a secure RNG and never sends a client a card it can't see (`shared/src/visibility.ts`, `server/src/projection.ts`).
- **The core of the reducer** for the actions listed above, with its tests.
- **The deck file format** and the built-in decks.
- **Tooling**: npm workspaces (`shared`, `server`, `client`), Vitest, Playwright, CI and the Fly.io deploy.

## Open questions

1. **Showing a hand:** should Show reveal the cards only to the viewer (current plan), or to everyone at once like turning a hand face up on the table?
2. **Face-down cards in zones:** should viewing a face-down pile use the same Show + notify approach?
3. **Selecting several cards:** tap to select and then drag the whole selection, or drag one card at a time to start?
4. **Area map on a phone:** a full-screen overlay while dragging, or a strip of small previews along the top edge?
5. **Who can edit areas:** only the host, or anyone at the table?
