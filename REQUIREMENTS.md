# Battleship — Requirements and Iteration Plan

Browser game in plain JavaScript (HTML + Bootstrap + vanilla JS). Human vs. computer.
The rules in the README are the source of truth. Nothing here adds or changes a rule.

## Team decisions (not covered by the rules)

| Decision | Choice |
|---|---|
| Opponent | Human vs. computer |
| Who fires first | Chosen randomly at the start of each game |
| Extra turn after a hit | No. Players strictly alternate. |
| Human ship placement | Click a cell on your grid to place the current ship, with a Rotate button to switch between horizontal and vertical |

## Technical approach

- `index.html` (project root) is the page; it loads `frontend/style.css`, `frontend/ui.js`, and `backend/game.js`. It sits at the root because Safari blocks pages opened from disk from loading files in a parent folder. Bootstrap comes from a CDN.
- `backend/game.js` holds the game rules only, with no DOM code: grid, placement, firing, win, and computer AI. It exports its functions so Jest can test it.
- `frontend/ui.js` holds the DOM rendering and click handling, and calls into `backend/game.js`.
- `tests/` holds the Jest tests (`npm test`). The README reference check is the minimum test set.

## High-level requirements

**R1 Grids.** Each player has a 10×10 grid with rows A–J and columns 1–10. The screen shows two grids: "Your Fleet", where your ships are visible, and "Enemy Waters", where enemy ships are hidden.

**R2 Fleet.** Each player has 5 ships: Carrier (5), Battleship (4), Cruiser (3), Submarine (3), Destroyer (2). That makes 17 ship cells.

**R3 Placement validity.** A ship is horizontal or vertical, lies fully inside the grid, and does not overlap another ship. Touching is allowed. An invalid placement is rejected.

**R4 Human placement.** The human places ships one at a time by clicking a cell for the ship's start. The Rotate button toggles horizontal or vertical. A hover preview is optional. Firing is not allowed until all 5 ships are placed.

**R5 Computer placement.** The computer places its 5 ships randomly and validly.

**R6 Firing.** On a turn, a player fires at one cell of the enemy grid. The result is **miss**, **hit**, or **sunk**. Sunk happens when the last cell of a ship is hit, and the game names the ship.

**R7 Repeated shot.** Firing at a cell already fired at is illegal. The player gets a message and does not lose the turn.

**R8 Turns.** The first shooter is chosen randomly. After that, the players strictly alternate, and a hit gives no extra turn.

**R9 Win.** A player wins by sinking all 5 enemy ships (17 hits). The game then ends and no more shots are allowed.

**R10 Computer opponent, Level 1.** The computer fires at a random cell it has not fired at.

**R11 Computer opponent, Level 2.** The computer tries the neighbors of a hit before firing randomly. The player selects the level.

**R12 Feedback.** A status area shows whose turn it is, the result of the last shot, which ship sank, and the winner.

## Iterations (about 8 minutes each)

Each iteration ends with something that works in the browser and passes its tests.

### Iteration 1 — Grids and ship placement (R1–R4)
- Data model in `backend/game.js` for the grid, the fleet, and placing a ship with validation.
- Render the two grids with the A–J and 1–10 labels.
- The human places all 5 ships by clicking, using the Rotate button.
- **Tests:** placement reference checks. Destroyer at A1 horizontally covers A1 and A2. Carrier at A9 horizontally is illegal. Cruiser at A2 vertically overlaps and is illegal. Cruiser at B2 vertically covers B2, C2, D2.

### Iteration 2 — Firing, sunk, and win (R5–R7, R9, R12)
- The computer places its ships randomly and validly.
- The human fires at Enemy Waters and sees miss, hit, or sunk with the ship's name.
- Repeated shots are rejected. Win detection works after 17 hits.
- **Tests:** shot sequence B5, A1, A1, A2 gives miss, hit, illegal, sunk (Destroyer). Win after all ships are sunk. Random placement is always valid (run it many times).

### Iteration 3 — Computer opponent, Level 1 (R8, R10)
- Random first shooter, then alternating turns between human and computer.
- The computer fires at random unfired cells, and its shots appear on Your Fleet.
- The game detects a loss as well as a win. A New Game button resets everything.
- **Tests:** the computer never repeats a cell. Turns alternate. Over 100 shots the computer covers every cell exactly once.

### Iteration 4 — Smarter computer and polish (R11)
- Level 2 hunt mode: after a hit, try the unfired neighbors (up, down, left, right) before firing randomly. Add a Level 1/2 selector.
- Polish if time allows: shot and hit counters, accuracy, wins and losses across games.
- **Tests:** after a hit at E5, the next Level 2 shot is one of D5, F5, E4, E6 (unfired ones only).
