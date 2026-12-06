## Context

`doMove` (shared/src/reducer.ts) applies the move's `face` / `faces` to each card. The client asks for face up when cards leave the player's own hand (`faceFor` in client/src/deck/gestures.ts, `defaultFace` in client/src/table/drag.ts); otherwise faces are kept. Zone options follow the pattern of `overlap` and `drop` (zoneAdd / zoneUpdate, setups record / expand / apply, view, Add zone and Edit sheets).

## Goals / Non-Goals

**Goals:** a per-zone face applied on arrival, authoritative on the server; Default unchanged; a per-move Turn over; the carried card shows the landing face.

**Non-Goals:** a table-wide default for playing out of hands; changing deals, setup deals, Flip or Turn over; hands or counter zones.

## Decisions

- **Data.** `Zone.face?: 'up' | 'down'` (missing = Default) through `zoneAdd`, `zoneUpdate` (`null` clears), setups (`SetupZoneSchema`, `PlanZone`, expand, `recordSetup`, `applySetup`) and the view (`face: 'default' | 'up' | 'down'`). Refused for hands (`HAND_ZONE`) and ignored for counter zones (they hold no cards).
- **Server wins.** In `doMove`, `to.face` (when set) replaces `opts.faces?.[id] ?? opts.face` for every card. Every move path goes through `doMove`, so drag, lens, in place, the Move sheet, multi-zone drops and moves within the zone all follow it, and the old table screen's face-down toggle is overridden too. The client keeps its hand-to-table face up request, which is today's Default.
- **Setup apply.** `applySetup` places its dealt cards with explicit faces, not through `doMove`, so the recorded counts stand.
- **UI.** A Face on arrival select (Default, Face up, Face down) in the Add zone and Edit sheets for every layout but counters (`DropSpotChoice` is the pattern).

- **Landing face rule.** A pure `landingFace({ faceUp, fromHand, turned, zoneFace })` in client/src/deck/handling.ts: `zoneFace` when set; otherwise the default (`fromHand` ? up : `faceUp`), the other way when `turned`. The ghost and `endDrag` both use it, so what shows is what lands; `endDrag` sends each card's face in `faces` (replacing `faceFor`), and the server's zone face still wins.
- **Turn over.** `useDeck.drag.turned: boolean`, false at each drag start. A fixed Turn over button shows while dragging, over the panel tabs (unusable while carrying; above the board's bottom scroll edge when the selection bar replaces them); drop hit-testing looks through it, so a drop under it lands on what is beneath; it toggles on its own pointerdown (a second finger); the gestures follow only the finger that pressed, so the second finger neither moves nor ends the drag. F toggles it with a keyboard.
- **Ghost.** The ghost reads the hovered zone (`zone:` or `lens:` key; a `seat:` key is that player's hand, no zone face) and draws each carried card with its landing face: the face for a known card landing up, the back for down, and the back with a gold Face up mark for a card the player cannot see landing up (the client does not know its face before the drop).

## Risks / Trade-offs

- A player expecting today's hand-to-table face up on a Face down zone sees a back; the zone's setting is visible in its Edit sheet. The face shown to the owner of a hand is unaffected while the card is in the hand.
