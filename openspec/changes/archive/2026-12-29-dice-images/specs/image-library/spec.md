## ADDED Requirements

### Requirement: Images used on dice are protected
A player SHALL NOT be able to delete a library image that one of their own die designs uses, in addition to the rule for decks. The library SHALL name the number of dice that use it.

#### Scenario: Used on a die
- **WHEN** Dave tries to delete Dark Mark, which is on a side of House die
- **THEN** it is not deleted, and the library says it is used by 1 die

#### Scenario: No longer used
- **WHEN** Dave takes Dark Mark off House die and no deck uses it
- **THEN** he can delete it
