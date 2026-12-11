## Why

A setup can't say where players' private cards go. Saving a table that has private cards pulled in records each private deck as an ordinary deck slot ("Dave's cards"), which can't be loaded by anyone else and shows as a broken slot in the editor; and a host who lays out a per-player "Private cards" zone has no way to make pulled-in cards land there.

## What Changes

- **Where private cards go:** a setup can name a zone for private cards: a per-player zone (each player's cards land in their own copy) or a shared zone. With none set, private cards arrive in their own pile in the "Private cards" area, as today.
- **Layout only:** applying a setup pulls in nobody's private cards; each player still taps "+ Private cards", and their cards land in the zone the setup named.
- **Saving a table:** private decks are no longer recorded as deck slots. If pulled-in private cards sit in a per-player (or shared) zone, that zone is recorded as where private cards go; the automatic "Dave's cards" piles are not recorded as zones.
- **Setup editor:** a "Private cards go to" choice listing the setup's zones, with "Their own pile (Private cards area)" as the default.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-setups`: setups can name the zone for private cards; saving a table leaves private decks out of the deck slots (a new requirement alongside Save table as setup).
- `private-cards`: pulled-in cards land in the zone the applied setup named, if any.

## Impact

- shared/src/setups.ts: `SetupContent.privateHome?: key`; `recordSetup` skips private decks and their piles and records `privateHome`.
- shared/src/table.ts / reducer: the applied setup's private zone kept on the table (`settings.privateHome`, a zone id or per-player group); `pullPrivate` uses the player's copy (or the shared zone) as the deck's home instead of making a pile; the "Private cards" area is only made when there's no such zone.
- server/src/setups.ts: apply maps the setup's key to the table's zone or group.
- client/src/pages/Setups.tsx (setup editor): the "Private cards go to" select.
- Tests: recordSetup and apply unit tests; reducer test for pulling into a per-player zone; e2e saving a table and pulling in after applying.
