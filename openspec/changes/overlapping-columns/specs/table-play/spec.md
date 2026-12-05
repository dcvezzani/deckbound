## ADDED Requirements

### Requirement: Overlapped columns
A column zone SHALL have a setting, Overlap with neighbouring columns, offered when adding or editing it and saved with setups. Consecutive columns with it on SHALL form one group in which each column covers the right part of the one before it, so every card's top-left corner stays visible, drawn with cards larger than compact cards. A zone set to start a new row SHALL start a new group. Each column SHALL remain its own zone.

#### Scenario: Seven bigger columns across a phone
- **WHEN** an area holds seven columns P1 to P7 with Overlap on, on a 375 px wide phone
- **THEN** all seven sit on one line, overlapping, with cards larger than compact cards and every card's corner index visible

#### Scenario: A new row splits the group
- **WHEN** P4 of seven overlapping columns is set to start a new row
- **THEN** P1 to P3 form one group and P4 to P7 another, on the next line

#### Scenario: Still separate zones
- **WHEN** a player drops a card on the visible part of P3 in an overlapped group
- **THEN** the card lands at the end of P3 and the log names P3
