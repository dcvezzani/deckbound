## ADDED Requirements

### Requirement: Deal pins
The Deal sheet SHALL offer a pin on Cards each and on Face. A pinned field SHALL open at the value the player last dealt with from that pile, and dealing SHALL update it; an unpinned field SHALL open at its default (1 card, face down). To SHALL NOT be pinned. Pins SHALL be kept on the player's device, for each pile of each table.

#### Scenario: Pin a count
- **WHEN** Dave pins Cards each, sets 5 and deals from Loot
- **THEN** the next time he opens Deal on Loot, Cards each is 5 and still pinned

#### Scenario: Pin face up
- **WHEN** Dave pins Face, chooses Face up and deals
- **THEN** Deal on that pile opens with Face up, and Cards each is back at 1 if not pinned

#### Scenario: Unpinned fields reset
- **WHEN** Dave deals 3 face up from Loot without pinning anything
- **THEN** the next Deal on Loot opens at 1 card, face down, to everyone

#### Scenario: Per pile and per device
- **WHEN** Dave has pinned 5 on Loot
- **THEN** Deal on Discard opens at 1, and Juventa's Deal on Loot opens at her own settings
