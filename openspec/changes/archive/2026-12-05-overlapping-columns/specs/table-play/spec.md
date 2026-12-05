## ADDED Requirements

### Requirement: Overlapped columns
A column zone SHALL have a setting, Overlap with neighbouring columns, offered when adding or editing it and saved with setups. Consecutive columns with it on SHALL form a group where each covers the right part of the one before, every card's corner visible, with cards larger than compact. Start a new row SHALL start a new group. Each column SHALL stay its own zone, taking drops on its visible part, header and the space below its cards.

#### Scenario: Seven bigger columns across a phone
- **WHEN** an area holds seven columns P1 to P7 with Overlap on, on a 375 px wide phone
- **THEN** all seven sit on one line, overlapping, with cards larger than compact cards and every card's corner index visible

#### Scenario: A new row splits the group
- **WHEN** P4 of seven overlapping columns is set to start a new row
- **THEN** P1 to P3 form one group and P4 to P7 another, on the next line

#### Scenario: Editing draws them as ordinary columns
- **WHEN** the area holding an overlapped group is being edited
- **THEN** its columns draw as ordinary columns, each with its own edit buttons, and overlap again when editing is done

#### Scenario: Still separate zones
- **WHEN** a player drops a card on the visible part of P3 in an overlapped group
- **THEN** the card lands at the end of P3 and the log names P3

#### Scenario: Drop on a header or below the cards
- **WHEN** a player drops a card on P3's header, and then another card in the empty space below P3's cards
- **THEN** both cards land at the end of P3
