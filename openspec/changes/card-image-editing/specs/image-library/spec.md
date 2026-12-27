## ADDED Requirements

### Requirement: Originals are kept for editing
Each image a player uploads or imports SHALL also keep its original file, at most 2000 pixels on its long side, recorded with that player's library entry and visible only to them. An image made by editing SHALL remember the original it came from and its framing. An original SHALL be removed from storage once no player's library refers to it.

#### Scenario: Upload keeps the original
- **WHEN** Dave imports a 1206×1600 photo
- **THEN** his library shows the image with Edit image… available

#### Scenario: Removing the image removes the original
- **WHEN** Dave deletes that image from his library and no other library entry uses its original
- **THEN** the original is gone from the server

### Requirement: Editing an image
While an image has its original in the player's library, the card form (front and back artwork) and the library SHALL offer Edit image…. It SHALL show the picture under a fixed card-shaped frame that the player can move by dragging, zoom by pinching or a slider, rotate a quarter turn, reset, and Auto-crop to fit the card found against its background. Saving SHALL make a new library image named "<name> (edited)" rendered from the original, and use it for that card in the draft.

#### Scenario: Crop a photo of a card
- **WHEN** Dave opens Edit image… on IMG_0963's front, taps Auto-crop and saves
- **THEN** the card's front is "IMG_0963 (edited)", showing the card filling the frame without the tablecloth, and IMG_0963 is still in his library

#### Scenario: Re-edit from the original
- **WHEN** Dave opens Edit image… on "IMG_0963 (edited)"
- **THEN** the editor shows the original photo framed as he left it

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
