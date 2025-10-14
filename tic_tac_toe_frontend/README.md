# Tic Tac Toe - LightningJS (Blits)

A modern, responsive Tic Tac Toe built with LightningJS (Blits) for the web. Features Player vs Player and Player vs Computer modes, Ocean Professional theme, keyboard navigation, and simple AI.

## Run

1. npm install
2. npm run dev
3. Open the app at http://localhost:3000

No environment variables required.

## Features

- Centered 3x3 board that stays square and responsive
- Ocean Professional theme (primary #2563EB, secondary/success #F59E0B, error #EF4444, background #f9fafb, surface #ffffff, text #111827)
- PvP and Computer modes, switchable via the controls panel
- New Game button resets the board (alternates starting player)
- Prevents overwriting occupied cells
- Detects win and draw, displays result/status
- Simple AI:
  - Win if possible, otherwise block opponent
  - Otherwise choose center, then corners, then sides
- Keyboard support: arrow keys move focus across cells, Enter selects, Back starts a new round
- Subtle rounded corners and card-like surfaces

## Files

- index.html (HTML host page)
- src/index.js (Blits.Launch entrypoint)
- src/App.js (application root, game state, AI, UI)
- src/components/Board.js (3x3 layout and focus handling)
- src/components/Cell.js (cell rendering and selection)
- src/styles/theme.css (theme variables for the HTML wrapper)

## Notes

- LightningJS renders via WebGL. Styling is defined in component attributes, not via DOM/CSS. The CSS file is for page background and theme variables only.
- The app uses a single Application root without external services or environment variables.

## Acceptance Criteria Mapping

- Launches on port 3000 with centered board, title, status, and controls (vite dev server).
- PvP/Computer selection via toggle chip; New Game resets.
- Alternating X/O turns; AI moves automatically when selected.
- Win/draw detection and result display.
- Theme colors and modern rounded/surface style used throughout.
- Board is responsive and centered; keyboard accessible.

## Resources

- Blits documentation: https://lightningjs.io/v3-docs/blits/getting_started/intro.html
- Blits Example App: https://blits-demo.lightningjs.io/?source=true
- Blits Components: https://lightningjs.io/blits-components.html
