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

## ADDED Requirements

### Requirement: Telescoping focus
While scrubbing a spread, a hand or a pile's fan, the cards SHALL NOT move; only magnification follows the finger. When the finger lifts, the row SHALL stay exactly as it was just before: the last card scrubbed (the focus) and its neighbours stay magnified and in place until a press outside the zone, so they can be tapped precisely.

#### Scenario: Tap a neighbour in a big spread
- **WHEN** a player scrubs a 40-card spread, lifts on the 20th card and taps the 21st
- **THEN** the 21st card, still magnified beside the 20th, is the one selected

#### Scenario: Smooth while scrubbing
- **WHEN** a player slides a finger back and forth along a 52-card fan
- **THEN** no card changes position, and the card under the finger is always the one shown large

#### Scenario: At rest as on release
- **WHEN** a player lifts the finger after scrubbing a hand
- **THEN** every card keeps the position and magnification it had just before the finger lifted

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
