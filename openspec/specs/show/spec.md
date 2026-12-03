# show Specification

## Purpose
Lets a player look at hidden cards (another player's hand, or the face-down cards in a zone) without asking anyone, while everyone at the table can see who is looking. Making looks visible to all, instead of asking permission, is what discourages cheating.

## Requirements

### Requirement: Show another player's hand
While viewing another player's side of the table, a seated player SHALL be able to tap Show on that player's hand to see its cards' faces, with no permission needed. Only the player who tapped Show SHALL see the faces; everyone else SHALL still see card backs. Cards that arrive in the hand while it is shown SHALL also be visible to the viewer. Tapping Hide, or Close on the viewer's banner, SHALL end the view.

#### Scenario: Only the viewer sees the faces
- **WHEN** Alex taps Show on Sam's hand while Kim is also looking at Sam's side
- **THEN** Alex sees the faces of Sam's cards and Kim still sees only card backs

#### Scenario: A player cannot Show their own hand
- **WHEN** a player asks to view their own hand
- **THEN** the request is refused

### Requirement: Show face-down cards in a zone
A seated player SHALL be able to choose Show from a zone's actions when the zone holds cards they cannot see, and SHALL then see the faces of every card in it in order (a pile top card first). Only that player SHALL see them, and the cards SHALL stay face down for everyone else. Closing the view SHALL end it.

#### Scenario: Look through the draw pile
- **WHEN** Kim chooses Show on the face-down Standard 52 pile
- **THEN** Kim sees every card in order, and the pile stays face down for Alex and Sam

### Requirement: Everyone is told
While a player is viewing a hand or a zone, every other participant SHALL see a lasting banner naming the viewer and what they are viewing, and the viewer SHALL see a banner saying that everyone can see it. The owner of a viewed hand SHALL see it marked on their own hand, and the hand owner's player chip SHALL show that someone is viewing it. Starting and ending a view SHALL be recorded in the table log without naming any card.

#### Scenario: The hand owner is told
- **WHEN** Alex starts viewing Sam's hand
- **THEN** Sam sees "Alex is viewing your hand" until Alex stops, and Kim sees "Alex is viewing Sam's hand"

### Requirement: Views end
A view SHALL end when the viewer closes it, when the viewer leaves the table, when the owner of the viewed hand leaves, when the viewed zone is removed, and when a setup is applied. An undo SHALL NOT start or end a view.

#### Scenario: The viewer leaves
- **WHEN** Alex is viewing Sam's hand and leaves the table
- **THEN** Sam's banner disappears and nobody is viewing the hand

### Requirement: Never sent to anyone else
The server SHALL send the identity of a viewed card only to the players viewing it.

#### Scenario: Network traffic
- **WHEN** Alex views Sam's hand and Kim inspects every message their client receives
- **THEN** no message to Kim contains the names or images of Sam's cards
