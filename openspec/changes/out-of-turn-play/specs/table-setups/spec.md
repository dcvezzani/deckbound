## ADDED Requirements

### Requirement: Setups carry the turn rule
Save table as setup SHALL record the turn rule when it is Strict, the setup editor SHALL offer it, and applying a setup SHALL set the table's turn rule (Relaxed when the setup has none).

#### Scenario: A strict setup
- **WHEN** the host saves a Strict table as a setup and applies it to another table
- **THEN** that table's turn rule is Strict
