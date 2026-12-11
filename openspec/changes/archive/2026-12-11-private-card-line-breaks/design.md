## Context

`CustomFace` puts the text in a flex box with default white-space, so newlines collapse. `customTextSize(text, half)` picks a size (a share of the card's width, in `cqw`) from the character count. `customName` already replaces runs of whitespace with a space for the card's name.

## Goals / Non-Goals

**Goals:** typed line breaks show wherever a private card is drawn; the text still fits.

**Non-Goals:** rich text, alignment choices, or measuring text in the browser.

## Decisions

- **Drawing.** `.cf-text` gets `white-space: pre-line` (line breaks kept, runs of spaces collapsed, long lines still wrap); the flex box stays centred, and the text inside is centred line by line.
- **Normalising.** The schema's text transform turns `\r\n` and `\r` into `\n`, trims each line's trailing spaces, drops blank lines at the start and end, and keeps at most one blank line in a row. More than 4 lines (after that) is refused with "At most 4 lines". The 120-character limit counts the normalised text.
- **Fitting.** `customTextSize(text, half)` uses `L` = the longest line's length and `n` = the number of lines: the width bound is the larger of the existing (wrapping) table keyed on `L` and `150 / L` capped at 30; the height bound is `100 / n` (`50 / n` for half height) in `cqw`; the smaller wins. For one line this matches today's sizes.
- **Maker.** The text box shows 3 rows and refuses a fifth line as it is typed (Enter does nothing past 4 lines); pasted text is cut to 4 lines with a hint.

## Risks / Trade-offs

- Cards saved before this with stray blank lines or more than 4 lines → they still load (the face is parsed with the new rules only when saved again; drawing just shows what is there, clipped by the box's `overflow: hidden`).
