## Context

- Card images are normalized to 750 by 1050 (`server/src/images.ts`), with transparent space around other shapes. Originals are kept in `image_sources` until the player deletes them.
- `canFetch` lets a player see an image they uploaded or hold, one in a deck they may view, or one in a deck at their table.
- `referenced()` decides what cleanup keeps. It looks for `frontImageId` and `backImageId` in decks and table decks, plus library entries.

Neither knows about dice, so without changes a die's image would be invisible to other players and could be cleaned up.

## Goals / Non-Goals

**Goals:** square images on sides that everyone who sees the die can see, for as long as the die exists.

**Non-Goals:** a separate dice image library, tinting, animation.

## Decisions

### The side stores its own square image and where it came from
An image side is `{ kind: 'image', diceImageId, fromImageId, crop, name, value? }`. `diceImageId` is a 512 by 512 WebP rendered by the server and stored by content like other images, but not added to the library, where it would look like a card. `fromImageId` is the library image, used for protection and for cropping again.

The crop is made from the original when it is kept, else from the library image itself with its transparent border trimmed.

*Alternative:* use the 750 by 1050 image and crop it when drawing. Rejected: a square cut from a card-shaped image is small and blurry, and each device would load far more than it draws.

### Access
`canFetch` also allows an image whose id is in a die at the player's current table (looked up in the live table state), in a setup the player may view, or in one of their own designs or saved zones. A `diceImageId` is only accepted in a table action, setup, saved zone or design when the sender may already fetch it, so ids can't be used to gain access.

### Cleanup
`referenced()` also collects `diceImageId` from designs, saved zones, setups (versions and drafts), stored table states and stored table actions. The actions matter because going back can return a die that was removed.

### Protection
`usage()` in `server/src/library.ts` also counts the player's designs by `fromImageId`, and the library's "used by" text gains dice.

## Risks / Trade-offs

- [Cleanup reads more stored text] → it runs rarely and already reads all decks; measure it with a large log before deploying.
- [Artwork with fine detail is unreadable on a 40 px die] → the side editor's preview shows the die at the table's real size.
- [Deleting the library image is blocked, although the die has its own copy] → on purpose, so the side can be cropped again and dice behave like decks.

## As built

- The square is at most 512 by 512: a smaller crop is not enlarged. Its id includes its owner, so two players who cut the same picture have separate files.
- `GET /api/library/images/:id/die-source` gives the picture being cropped (the original, or the card image without its clear border), and `POST /api/library/images/:id/die` cuts the square.
- A zone's copy of a die leaves out `fromImageId` and `crop`; only My dice keeps them.
- A new square is made before its design is saved, so cleanup leaves unused squares alone for a day.
- Cleanup also reads the moments a running table can go back to. Its scan took about 0.3 s with 200,000 stored actions.
- Images in a setup opened by its share link are fetched with that link.
- An image that can't be loaded shows a question mark on the die; its name is still read out and logged.
