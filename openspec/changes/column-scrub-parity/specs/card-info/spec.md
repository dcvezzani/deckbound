## ADDED Requirements

### Requirement: A column moves vertically in full view
When full view shows a card of a column, moving through its cards SHALL work up and down instead of sideways, as the column scrubs on the table: dragging up jogs to later cards and down to earlier ones, a fast flick up or down keeps moving, tapping the bottom third shows the next card and the top third the previous one, and the up and down arrow keys step too. Sideways drags and taps SHALL NOT step. When a column card's details are too long to fit, dragging on them SHALL scroll them.

#### Scenario: Drag up through a column
- **WHEN** a player opens the second card of a 5-card column in full view and slowly drags about 80 px up
- **THEN** full view shows the fourth card

#### Scenario: Tap the bottom for the next card
- **WHEN** a player in Card mode taps the bottom third of full view showing the second card of a column
- **THEN** full view shows the third card, and tapping the right side instead does nothing
