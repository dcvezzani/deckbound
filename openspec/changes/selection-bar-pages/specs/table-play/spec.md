## MODIFIED Requirements

### Requirement: The selection toolbar's More menu
The selection toolbar SHALL show the selection's actions on the bar itself, in this order: Info (one card), Point, Flip, Rotate (a quarter turn), Reverse (one zone only) and Paint (a toggle showing whether it is on), with the count at the start and Clear at the end. No menu SHALL float over the cards. Acting, or toggling Paint, SHALL keep the bar as it is, so an action can be repeated.

#### Scenario: Rotate twice
- **WHEN** a player selects a card on a phone, taps More… until Rotate shows, and taps Rotate twice
- **THEN** the card has turned half a turn and Rotate is still on the bar

#### Scenario: Paint stays open
- **WHEN** a player shows Paint on the bar and turns it off
- **THEN** Paint shows off and stays on the bar

#### Scenario: Nothing hidden
- **WHEN** a player selects a card in their hand and shows Flip on the bar
- **THEN** no menu covers the hand

#### Scenario: Cards in another player's hand
- **WHEN** a player selects a card back in another player's hand
- **THEN** the toolbar offers Point, Paint and Clear, and no Flip, Rotate or Reverse

### Requirement: The selection survives Flip, Rotate and Reverse
Cards a player has selected SHALL stay selected after that player flips, rotates or reverses them, including cards that become hidden from them (turned face down on a shared zone). Other players SHALL NOT be able to follow those hidden cards because of this, and moves, shuffles, cuts and deals SHALL keep hiding which hidden card is which from everyone.

#### Scenario: Flip and back
- **WHEN** a player selects a face-up card on the Table, shows Flip on the bar, taps Flip and then Flip again
- **THEN** the card is face down after the first tap and face up after the second, selected throughout, with Flip still on the bar

#### Scenario: Others cannot follow
- **WHEN** Alex turns a selected Table card face down
- **THEN** Sam's view of that card changes as it does today, and Sam is told nothing that links it to the face-up card it was

## ADDED Requirements

### Requirement: The selection toolbar pages its actions
When the selection toolbar's actions don't all fit on one line, the bar SHALL show as many as fit and a More… button, just before Clear, that moves to the next page, going back to the first page after the last. When they all fit, there SHALL be no More…. The bar SHALL go back to its first page when the selection clears.

#### Scenario: More… goes round
- **WHEN** a player on a phone keeps tapping More…
- **THEN** each action shows on one page, and after the last page the first page shows again

#### Scenario: Room for everything
- **WHEN** a player selects a card on a wide screen
- **THEN** every action shows on the bar and there is no More…
