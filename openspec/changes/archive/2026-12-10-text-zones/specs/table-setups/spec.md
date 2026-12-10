## ADDED Requirements

### Requirement: Setups carry text zones
A setup SHALL record text zones with their layout and starting text (per seat included), the setup editor SHALL offer the Text layout with a text field, and applying a setup SHALL create the text zones with their text.

#### Scenario: Save and apply a reminder
- **WHEN** the host saves a table whose Conditions text zone says "Round 1" and applies the setup to a new table
- **THEN** the new table has a Conditions text zone saying "Round 1"
