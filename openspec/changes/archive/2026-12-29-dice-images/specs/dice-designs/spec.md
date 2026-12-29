## ADDED Requirements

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
