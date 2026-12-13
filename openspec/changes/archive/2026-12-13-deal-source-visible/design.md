## Context

`SetupZone.slot` and `hands.slot` are optional and default to the first slot in `expandSetup`. The editor shows a zone's deck dropdown only with two or more slots and has none for hands. `recordSetup` already records a hand slot when most hand cards came from another slot.

## Decisions

- **When a zone shows its deck.** When it deals: down or up is not 0 (a number, "rest" or by player count). Text zones never. One slot: "From: <label>" as plain text. Two or more: the dropdown, labelled "Zone N deck", with "From:" before it.
- **Hands.** With two or more slots and hands dealt (count not 0), a dropdown "Hand cards deck" beside the face dropdown. Choosing the first slot clears `hands.slot` (the default), so saved content stays as it was for setups that never changed it.
- **Removing a slot.** Zones and hands pointing at it lose `slot` (back to the first slot); today a zone keeps a missing slot and the setup fails to save with "uses a missing deck slot".

## Risks / Trade-offs

- **More text in a busy row** → shown only for zones that deal, and as short as "From: Main".
