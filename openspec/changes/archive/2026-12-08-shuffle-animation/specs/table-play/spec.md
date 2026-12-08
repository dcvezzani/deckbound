## ADDED Requirements

### Requirement: Shuffle animation
When a pile is shuffled, or cut at random, every player SHALL see a short riffle over it (under a second): two halves slide apart, lean in and drop back in alternating, then square up, drawn as copies of the pile's top card. Other players SHALL also see the shuffler's name over the pile in their color. With reduced motion on, there SHALL be no movement, only the name. The animation SHALL not block taps or change the pile.

#### Scenario: Shuffle the draw pile
- **WHEN** Dave shuffles Draw
- **THEN** Dave and Sally see a riffle over Draw that ends within a second, and Sally also sees "Dave" over it in Dave's color

#### Scenario: Reduced motion
- **WHEN** Sally has reduced motion on and Dave shuffles Draw
- **THEN** Sally sees no riffle, only "Dave" over Draw

#### Scenario: Taps still work
- **WHEN** a player taps Draw while its riffle plays
- **THEN** Draw's actions open as usual
