# Spec Delta

## MODIFIED Requirements

### Requirement: Paint selection
Once at least one card in a zone is selected, scrubbing in that zone SHALL paint the selection while the selection toolbar's Paint toggle is on (its default): a scrub that starts on an unselected card SHALL select every card it passes over, and one that starts on a selected card SHALL deselect them. While Paint is off, scrubbing SHALL only telescope and magnify, so a card can then be tapped. When nothing is selected, scrubbing SHALL only preview.

#### Scenario: Select five cards in one stroke
- **WHEN** a player taps one card, then scrubs from an unselected neighbour across four more
- **THEN** five cards are selected

#### Scenario: Look without painting
- **WHEN** a player with two cards selected turns Paint off, scrubs across a large spread and taps the card left in focus
- **THEN** only that card is added to the selection

### Requirement: Looking through a pile
Pressing a pile and sliding sideways SHALL fan the pile out floating over the neighbouring zones, under the finger, the way the drop lens opens, without moving any zone: bottom card first and top card last, showing each card the player can see face up and the others as backs, with the card under the finger in the loupe. The fan SHALL stay open after the finger lifts, until the player taps outside it, taps its close button, or the pile is emptied.

#### Scenario: Look through the discard pile
- **WHEN** a player presses the Discard pile and slides along it, then lifts the finger
- **THEN** the pile's cards are shown as a row floating over the zones around it, each face-up card visible, it stays open, and no zone has moved


## ADDED Requirements

### Requirement: Rows for big piles
A pile of more than 20 cards SHALL fan out in rows of up to 13, read left to right and top to bottom, each row telescoping on its own.

#### Scenario: A full deck in rows
- **WHEN** a player fans out a pile of 52 cards
- **THEN** the fan shows four rows of 13 cards

### Requirement: Telescoping focus
Scrubbing a spread, a hand or a pile's fan SHALL spread the cards around the finger apart, with room on both sides of the card in focus, and compress the cards farther away. When the finger lifts, the last card in focus SHALL stay in focus with that spacing until a new scrub in that zone, a tap outside it, or the zone changes, so that it and its neighbours can be tapped precisely.

#### Scenario: Tap a neighbour in a big spread
- **WHEN** a player scrubs a 40-card spread, lifts on the 20th card and taps the 21st
- **THEN** the 21st card, shown wide beside the 20th, is the one selected

### Requirement: The large card avoids the scrubbed cards
The large card view shown while scrubbing SHALL be placed on whichever side of the scrubbed cards (above or below) has more room, shrinking to fit that room, so that it never covers the cards being scrubbed.

#### Scenario: A fan near the top
- **WHEN** a player scrubs a pile's fan that opened near the top of the screen
- **THEN** the large card appears below the fan and every card of the fan stays visible

### Requirement: Double tap flips
A double tap on a pile SHALL flip its top card. A double tap on any other card SHALL flip that card where the player may flip it, and SHALL leave the selection as it was.

#### Scenario: Flip the top of the draw pile
- **WHEN** a player double-taps a face-down draw pile
- **THEN** its top card turns face up for everyone
