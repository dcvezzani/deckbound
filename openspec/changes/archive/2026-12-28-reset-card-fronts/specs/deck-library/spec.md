## MODIFIED Requirements

### Requirement: Auto-crop fronts of several cards
The Edit N cards sheet SHALL offer Auto-crop fronts as one Front artwork choice, showing how many selected fronts can be cropped. If any of those fronts were already edited by hand, the owner SHALL choose to skip or re-crop them before applying. Applying SHALL crop each front from its original as Auto-crop on import does and use the result for that card in the draft; fronts with no original or no card found SHALL stay, and the result SHALL say how many were cropped and skipped.

#### Scenario: Crop the fronts of imported photos
- **WHEN** Dave selects 10 cards whose fronts are photos with originals, chooses Auto-crop fronts and applies
- **THEN** each card's front is its photo cropped to the card, the deck shows Unsaved, and the result says "Auto-cropped 10 fronts"

#### Scenario: Keep fronts edited by hand
- **WHEN** 2 of the selected fronts were edited by hand and Dave chooses Auto-crop fronts
- **THEN** he is asked to skip or re-crop them, and choosing Skip leaves those 2 fronts as they were

#### Scenario: Re-crop fronts edited by hand
- **WHEN** Dave chooses Re-crop for the fronts edited by hand and applies
- **THEN** those fronts are replaced by Auto-crop's result, and Edit image… still opens their originals

#### Scenario: Fronts without originals
- **WHEN** 2 of the selected cards were copied from another deck and Dave applies Auto-crop fronts
- **THEN** their fronts stay, and the result says 2 have no original

## ADDED Requirements

### Requirement: Reset fronts of several cards
The Edit N cards sheet SHALL offer Reset fronts to the uncropped photo as a Front artwork choice, showing how many selected fronts it applies to. Applying SHALL put each cropped front back to its whole original photo in the draft, reusing the uncropped library image when there is one. Fronts that are not cropped or have no original SHALL stay, and the result SHALL say how many were reset and skipped.

#### Scenario: Undo bad crops
- **WHEN** Dave selects 6 cards whose fronts were auto-cropped, chooses Reset fronts and applies
- **THEN** each card's front is its whole uploaded photo again, the deck shows Unsaved, and the result says "Reset 6 fronts"

#### Scenario: The uncropped image is reused
- **WHEN** a selected front was cropped from a photo still in Dave's library and he resets it
- **THEN** the card's front is that library image, and no new image is added

#### Scenario: Skipped fronts
- **WHEN** the selection includes a front that was never cropped and one copied from another deck
- **THEN** both stay, and the result says 1 isn't cropped and 1 has no original

#### Scenario: Crop again after a reset
- **WHEN** Dave resets fronts, then chooses Auto-crop fronts for the same cards
- **THEN** the fronts are cropped again from their originals
