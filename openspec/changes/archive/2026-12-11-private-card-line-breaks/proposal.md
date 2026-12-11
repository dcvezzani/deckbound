## Why

A private card's text is saved with the line breaks the player typed, but it is drawn on one line: "No⏎touchie" shows as "No touchie". Players break lines on purpose, to shape a short message.

## What Changes

- **Line breaks show:** the text keeps its line breaks on the card, in the maker's preview, in full view and everywhere else a private card is drawn.
- **At most 4 lines:** the maker stops at 4 lines; the server refuses more (blank lines at the ends are trimmed, runs of blank lines inside are kept as one).
- **Fitted by lines:** the text size comes from the longest line and the number of lines, so "No⏎touchie" draws larger than "No touchie" on one line.
- **One line where it is a name:** the log, the screen-reader label and the card's name read a line break as a space.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: a new requirement that private card text keeps line breaks (up to 4 lines) and is fitted by its lines.

## Impact

- shared/src/cards.ts: `CustomFaceSchema.text` normalises line endings, trims blank lines at the ends, collapses repeated blank lines and refuses more than 4 lines; `customName` already joins lines with spaces.
- client/src/components/Card.tsx: `CustomFace` draws with `white-space: pre-line`; `customTextSize` fits by the longest line and the line count.
- client/src/components/PrivateCards.tsx: the maker's text box keeps to 4 lines.
- client/src/styles.css: `.cf-text` keeps line breaks.
- Tests: unit tests for the schema and the fitting; the private-cards e2e makes a two-line card and checks it shows on two lines.
