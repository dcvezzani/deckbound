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
A design SHALL have one die color and one glyph color, used on all its sides; emoji SHALL keep their own colors. The editor SHALL show a live preview and SHALL warn, without refusing, when the two colors are hard to tell apart (a contrast below 3 to 1).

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
