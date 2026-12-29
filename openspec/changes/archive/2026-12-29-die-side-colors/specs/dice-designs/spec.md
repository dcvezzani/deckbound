## ADDED Requirements

### Requirement: Colors on a side
Each side of a design, whatever it shows, MAY have its own die color, its own glyph color, or both. A color a side does not set SHALL be the die's, also after the die's color changes. The side editor SHALL show whether each color is the die's or the side's own, and SHALL be able to put it back to the die's. The colors SHALL be used wherever the die shows that side: the design, the zone, its table default and rolls. A die not rolled yet SHALL use the die's colors.

#### Scenario: One red side
- **WHEN** Dave makes the glyph color of side 1, a skull, red on a die with black numbers
- **THEN** the skull is red and sides 2 to 6 stay black, in the editor and at a table with that die

#### Scenario: A plain number
- **WHEN** Dave gives side 6 a gold die color and leaves it a plain 6
- **THEN** side 6 is gold, still reads 6 and still counts 6

#### Scenario: Following the die
- **WHEN** side 1 has its own glyph color only, and Dave changes the die's color and glyph color
- **THEN** side 1 takes the new die color and keeps its own glyph color

#### Scenario: Back to the die's color
- **WHEN** Dave puts side 6's color back to the die's
- **THEN** side 6 looks like the other sides and follows the die again

#### Scenario: Not rolled
- **WHEN** a die with a red side 1 has not been rolled
- **THEN** it shows no value, in the die's colors

#### Scenario: Images
- **WHEN** an image side has its own colors
- **THEN** its background and outline use them and the image keeps its own colors

### Requirement: Side colors that are hard to read
When a side's die color and glyph color, each its own or the die's, are too close to read, the editor SHALL say so for that side, as it does for the die's colors. It SHALL NOT stop the player from saving. The die's own warning SHALL be unchanged.

#### Scenario: Too close
- **WHEN** Dave gives side 1 a red die color and a red glyph color
- **THEN** the side editor says that they will be hard to read, and he can still save

#### Scenario: Caused by the die
- **WHEN** side 1 has its own black glyph color and Dave makes the die's color black
- **THEN** the die editor says that side 1 will be hard to read

## MODIFIED Requirements

### Requirement: Die and glyph colors
A design SHALL have one die color and one glyph color, used on every side that does not set its own; emoji SHALL keep their own colors. The editor SHALL show a live preview and SHALL warn, without refusing, when the two colors are hard to tell apart (a contrast below 3 to 1).

#### Scenario: Colors that clash
- **WHEN** Dave chooses a dark blue die with black glyphs
- **THEN** the editor warns that the glyphs are hard to see, and he can still save
