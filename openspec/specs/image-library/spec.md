# image-library Specification

## Purpose
A player's private image library: images imported ahead of time (singly or in bulk), named, kept until deleted, and chosen when setting card fronts, card backs and deck backs, or to create cards directly.

## Requirements

### Requirement: Personal image library
Each player SHALL have a private image library. Every image the player imports or uploads SHALL be added to it with a name, which defaults to the file name without its extension. A player SHALL be able to rename their library images. A player's library SHALL be visible only to that player. Images in any player's library SHALL NOT be removed by automatic image cleanup.

#### Scenario: Upload joins the library
- **WHEN** a player uploads "goblin-archer.png" as a card front
- **THEN** the image appears in their library named "goblin-archer"

#### Scenario: Unused library image is kept
- **WHEN** a library image is used by no deck for more than a day
- **THEN** it is still in the library and can still be fetched by its owner

#### Scenario: Library is private
- **WHEN** another player lists images
- **THEN** they see only their own library, never this player's

#### Scenario: Rename
- **WHEN** the player renames "goblin-archer" to "Goblin Archer"
- **THEN** the library and its search show the new name

### Requirement: Importing several images at once
A player SHALL be able to choose several image files in one action to import into their library. Each file SHALL be checked and normalised with the same rules as single uploads. The system SHALL show progress per file. A file that fails SHALL be listed with its reason, and the other files SHALL still import. Importing an image already in the library SHALL NOT create a duplicate.

#### Scenario: Bulk import with one bad file
- **WHEN** a player imports 12 files and one is a 15 MB image
- **THEN** 11 images join the library, and the oversized file is reported with the upload rules

#### Scenario: Re-import is not duplicated
- **WHEN** a player imports a file whose image is already in their library
- **THEN** the library still has one entry for it

### Requirement: Browsing the library
The library SHALL be available from the deck editor and on its own Images page. It SHALL show each image as a thumbnail with its name and how many cards and deck backs use it. It SHALL be searchable by name. In the deck editor, it SHALL offer a "This deck" view (images the open deck uses) and an "All" view.

#### Scenario: Deck view and all images
- **WHEN** the owner opens the Images section of a deck that uses 3 of their 20 library images
- **THEN** "This deck" shows 3 images and "All" shows 20

#### Scenario: Search
- **WHEN** the player types "gob" in the library search
- **THEN** only images whose names contain "gob" are shown, ignoring case

### Requirement: Choosing artwork from the library
Wherever a card front, card back or deck back image is set, the player SHALL be able to choose an image from their library in addition to uploading a new one. Uploading with a preview, and removing an image, SHALL keep working as before.

#### Scenario: Set a front from the library
- **WHEN** the player chooses "Choose from images..." on a card's front and taps "goblin-archer"
- **THEN** the card's front is that image, and it shows in the form without another upload

#### Scenario: Upload still works
- **WHEN** the player uses "Choose front...", previews a file and accepts it
- **THEN** the card's front is set, as before, and the image is also in the library

#### Scenario: Deck back from the library
- **WHEN** the owner sets the deck back image from the library in deck settings
- **THEN** cards without their own back use it

### Requirement: Creating cards from images
From the library in the deck editor, the owner SHALL be able to select several images and create one card per image in the open deck. Each card SHALL be named after its image, SHALL use the image as its front, and SHALL take its other fields from the deck's remembered new-card values where those are pinned (otherwise copies 1 and the property template). The cards SHALL be added to the deck draft in the order selected.

#### Scenario: A deck from a folder
- **WHEN** the owner selects 12 library images and taps "Create 12 cards"
- **THEN** 12 cards are added, each named after its image and showing it as the front

#### Scenario: Pinned values apply
- **WHEN** the owner has pinned Copies 2 and back artwork, then creates cards from 3 images
- **THEN** each new card has 2 copies and the pinned back

### Requirement: Deleting library images
A player SHALL be able to delete a library image only when none of their own decks uses it (in its current version or unsaved draft). For an image in use, the library SHALL show where it is used and SHALL NOT delete it. Deleting SHALL remove it from the player's library. The stored file SHALL remain while any other library, deck version, draft or table still uses it, and SHALL otherwise be removed.

#### Scenario: Unused image deleted
- **WHEN** the player deletes a library image none of their decks uses
- **THEN** it disappears from the library

#### Scenario: Others keep their copy
- **WHEN** the player deletes an image that another player's library or a clone of their deck also uses
- **THEN** the other player's copy and the clone's artwork keep working

#### Scenario: Used image protected
- **WHEN** the player tries to delete an image used by 3 cards in 2 decks
- **THEN** it is not deleted, and the library says it is used by 3 cards in 2 decks

### Requirement: Existing images join libraries
When this feature is introduced, each player's library SHALL be populated with the images they uploaded and the images used by decks they own. Each SHALL be named after a card that uses it plus its role, such as "Cruiser (front)" or "Deck back", or "Image" when unused.

#### Scenario: Backfill
- **WHEN** a player who already has a deck with a card "Cruiser" with front art opens their library
- **THEN** the library contains that image named "Cruiser (front)"

### Requirement: Originals are kept for editing
Each image a player uploads or imports SHALL also keep its original file, at most 2000 pixels on its long side, recorded with that player's library entry and visible only to them. An image made by editing SHALL remember the original it came from and its framing. An original SHALL be removed from storage once no player's library refers to it.

#### Scenario: Upload keeps the original
- **WHEN** Dave imports a 1206×1600 photo
- **THEN** his library shows the image with Edit image… available

#### Scenario: Removing the image removes the original
- **WHEN** Dave deletes that image from his library and no other library entry uses its original
- **THEN** the original is gone from the server

### Requirement: Editing an image
While an image has its original in the player's library, the card form (front and back artwork) and the library SHALL offer Edit image…. It SHALL show the original with a crop box whose edges the player can drag, a preview, Auto-crop, Rotate 90° and Reset. The result SHALL be the crop at its own shape, centred in the card shape with transparent space around it. Saving SHALL make a new library image named "<name> (edited)" rendered from the original, and use it for that card in the draft.

#### Scenario: Crop a photo of a card
- **WHEN** Dave opens Edit image… on IMG_0963's front, taps Auto-crop and saves
- **THEN** the card's front is "IMG_0963 (edited)", showing only the card at its own shape, centred, with no tablecloth, and IMG_0963 is still in his library

#### Scenario: Nudge an edge
- **WHEN** Dave drags the crop box's left edge inwards past a sliver of table left by Auto-crop
- **THEN** the preview shows the card without the sliver, still centred

#### Scenario: Re-edit from the original
- **WHEN** Dave opens Edit image… on "IMG_0963 (edited)"
- **THEN** the editor shows the original photo with the crop box where he left it

### Requirement: Deleting originals
A player SHALL be able to delete the originals of all images used by a deck from the deck editor, after seeing how many there are and the space they take, and the original of one image from the library. The library SHALL show how many originals are kept and their total size. Deleting originals SHALL NOT change any image, deck or table; Edit image… SHALL NOT be offered for those images afterwards, with a note to upload the image again to edit it.

#### Scenario: Clean up after building a deck
- **WHEN** Dave chooses Delete originals… in Loot's editor and confirms deleting 12 originals (4.3 MB)
- **THEN** the library shows no originals kept for those images and every Loot card looks as before

#### Scenario: No editing without the original
- **WHEN** Dave opens a Loot card whose image's original was deleted
- **THEN** there is no Edit image…, and a note says to upload the image again to edit it

### Requirement: Copied cards have no originals
Copying cards or cloning a deck SHALL NOT give the copier the originals of its images. A card whose artwork is not in the player's library SHALL NOT offer Edit image… and SHALL show a note that the image came from another deck and to upload their own image to edit it. Edits and deleted originals of the uploader SHALL NOT change the copier's cards.

#### Scenario: Copied card
- **WHEN** Sam copies Dave's Loot cards into his own deck and opens one
- **THEN** there is no Edit image…, and a note says the image came from another deck and to upload his own image to edit it

#### Scenario: Uploader edits later
- **WHEN** Dave then edits that card's image and deletes the originals
- **THEN** Sam's copied card still shows the image it had

### Requirement: Auto-crop on import
Import images SHALL offer Auto-crop each image, on by default and remembered on the browser when turned off. With it on, each imported image in which a card stands out from its background SHALL join the library once, cropped to that card and centred as Edit image… would, named after its file, keeping its original and the crop for Edit image…; other images SHALL join uncropped. The import's summary SHALL say how many were auto-cropped.

#### Scenario: Import photos of cards
- **WHEN** Dave imports two photos of cards lying on a cloth with Auto-crop each image on
- **THEN** his library gains two images named after the files, each showing only its card, and the summary says "Imported 2 images, 2 auto-cropped"

#### Scenario: Already edited images
- **WHEN** Dave turns Auto-crop each image off and imports finished card art
- **THEN** the images join uncropped, and the option is still off the next time he imports

#### Scenario: Nothing stands out
- **WHEN** Dave imports a plain picture with Auto-crop each image on
- **THEN** it joins his library uncropped

#### Scenario: Adjust an auto-cropped image
- **WHEN** Dave opens Edit image… on an auto-cropped image
- **THEN** the editor shows the original photo framed as Auto-crop left it

### Requirement: Auto-crop finds the card against any plain background
Auto-crop SHALL find the card when the background around it differs clearly from the card's edge, whatever the surface (cloth, paper, a table), including when the card nearly fills the photo, and SHALL set the crop box to the card's edges. When no card stands out, it SHALL leave the crop box as it was and say to frame the card by hand.

#### Scenario: A card on white paper
- **WHEN** Dave runs Auto-crop on a photo of a dark-bordered card on a white sheet of paper
- **THEN** the crop box sits on the card's edges

#### Scenario: A background like the card's edge
- **WHEN** Dave runs Auto-crop on a photo of a black-bordered card on a black desk
- **THEN** the crop box is unchanged and a note says no card was found and to frame it by hand

### Requirement: Images used on dice are protected
A player SHALL NOT be able to delete a library image that one of their own die designs uses, in addition to the rule for decks. The library SHALL name the number of dice that use it.

#### Scenario: Used on a die
- **WHEN** Dave tries to delete Dark Mark, which is on a side of House die
- **THEN** it is not deleted, and the library says it is used by 1 die

#### Scenario: No longer used
- **WHEN** Dave takes Dark Mark off House die and no deck uses it
- **THEN** he can delete it
