## ADDED Requirements

### Requirement: Adding a zone from the library
While editing an area, the Add zone sheet SHALL offer the editor's saved zones; choosing one SHALL add an empty copy of it to the area with its definition (kind, settings, one per player, text, and a free zone's height, lock and card positions), announced like any added zone.

#### Scenario: Pull a pyramid
- **WHEN** Dave edits Main, opens Add zone and picks Pyramid from My zones
- **THEN** Main gains an empty free zone named Pyramid with the saved height, lock and 28 position outlines, and the log says Dave added Pyramid

#### Scenario: Nothing saved yet
- **WHEN** Sam, who has no saved zones, opens Add zone
- **THEN** From My zones says he has no saved zones and how to save one
