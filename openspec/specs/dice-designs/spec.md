# dice-designs Specification

## Purpose

Players design their own dice, with any number of sides, colors and a glyph on each side, keep them in a private library and reuse them in dice zones and setups.

## Requirements

### Requirement: My dice
The app SHALL offer a My dice page listing the player's own die designs, each drawn with its name and number of sides, where the player can create, edit, copy, rename and delete them. Designs SHALL be visible only to the player who made them. Two designs of one player SHALL NOT have the same name.

#### Scenario: Create a design
- **WHEN** Dave creates House die with 6 sides and saves it
- **THEN** My dice lists House die, and it is offered when Dave adds dice to a zone

#### Scenario: Private
- **WHEN** Sam opens My dice
- **THEN** none of Dave's designs are listed

#### Scenario: Same name
- **WHEN** Dave saves a second design named House die
- **THEN** he is told the name is taken and nothing is overwritten

### Requirement: Number of sides
A design SHALL have any whole number of sides from 2 to 1,000. A new design SHALL be numbered from 1 up. Adding sides SHALL continue the numbering and leave existing sides as they are. Removing sides SHALL drop the last ones, after a warning when any of them was changed from its plain number. Every side SHALL be equally likely.

#### Scenario: Seven sides
- **WHEN** Dave creates a design with 7 sides
- **THEN** its sides read 1 to 7

#### Scenario: Only a few special sides
- **WHEN** Dave creates a design with 100 sides and puts a skull on side 1
- **THEN** the other 99 sides still read 2 to 100 without being filled in

#### Scenario: Removing a changed side
- **WHEN** side 7 shows Lightning and Dave changes the design to 6 sides
- **THEN** he is warned that Lightning will be dropped, and nothing changes unless he agrees

### Requirement: What a side shows
Each side SHALL show a number, a text of up to 4 characters where an emoji counts as one, or an icon from a set shipped with the app. A text or icon side SHALL have a name, which starts as its text or the icon's name, and MAY have a whole number that counts towards totals. The same glyph MAY be on several sides.

#### Scenario: An icon that counts
- **WHEN** Dave gives side 5 the heart icon, names it Heart and enters the number 2
- **THEN** a roll of side 5 shows the heart and counts 2 towards the total

#### Scenario: No number
- **WHEN** Dave leaves the number of Lightning empty
- **THEN** a roll of Lightning adds nothing to the total

#### Scenario: Works offline
- **WHEN** a player opens the icon picker
- **THEN** every icon comes from the app itself, not from another site

### Requirement: Die and glyph colors
A design SHALL have one die color and one glyph color, used on every side that does not set its own; emoji SHALL keep their own colors. The editor SHALL show a live preview and SHALL warn, without refusing, when the two colors are hard to tell apart (a contrast below 3 to 1).

#### Scenario: Colors that clash
- **WHEN** Dave chooses a dark blue die with black glyphs
- **THEN** the editor warns that the glyphs are hard to see, and he can still save

### Requirement: How dice are drawn
Dice with 2, 4, 6, 8, 10, 12 and 20 sides SHALL be drawn in their known shapes, a 2-sided die as a coin. Dice with any other number of sides SHALL all be drawn as the same neutral shape. The die's name SHALL be shown with it, "d7" for a plain die with 7 sides. Glyphs SHALL fit inside the shape, and screen readers SHALL be given the die's name and the name of the side it reads.

#### Scenario: No known shape
- **WHEN** a zone holds a d7 and a d100
- **THEN** both are drawn as the neutral shape, labelled d7 and d100, and a result of 100 fits inside it

#### Scenario: Screen reader
- **WHEN** a House die reads the heart icon named Heart
- **THEN** a screen reader is given "House die" and "Heart"

### Requirement: Images on sides
A side of a design MAY show an image instead of a number, text or icon. The player SHALL choose it from their image library or upload one, with the same upload rules as card images, and SHALL crop it to a square. An image side SHALL have a name, which starts as the image's name, and MAY have a number, like an icon side. The image SHALL be drawn inside the die's shape, keeping its proportions and its own colors.

#### Scenario: From the library
- **WHEN** Dave edits side 3 of House die, chooses Dark Mark from his library and crops it
- **THEN** the preview shows the square crop on the die and the side is named Dark Mark

#### Scenario: Upload
- **WHEN** Dave uploads a picture while editing a side
- **THEN** it joins his image library and he can crop it for the side

#### Scenario: Not cut off by the shape
- **WHEN** a d20 reads an image side
- **THEN** the whole square crop is visible inside the d20's shape

### Requirement: Dice images are visible with the dice
Everyone who can see a die SHALL be able to see its images: players and spectators at a table that holds it, and anyone who may view a setup that holds it. Other players SHALL NOT be able to fetch them. A die SHALL be refused when it names an image that the player adding it may not see.

#### Scenario: At the table
- **WHEN** Dave's table holds a House die and Sam joins
- **THEN** Sam sees the images on the House die

#### Scenario: Not at the table
- **WHEN** a player who has no access to the die asks for its image
- **THEN** the server answers that it is not found

### Requirement: Dice images are kept while used
An image on a side SHALL be kept while any design, table, setup or saved zone holds a die that uses it, also after the design or the library image is gone.

#### Scenario: The design is deleted
- **WHEN** Dave deletes House die from My dice while a table still holds a copy
- **THEN** the table's House die still shows its images

#### Scenario: Going back
- **WHEN** the House die is removed from the table and a player goes back to before that
- **THEN** the House die is back with its images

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
