// game.js — Battleship rules only (no DOM code), so it can be unit-tested with Jest.
// Works in the browser (functions become globals) and in Node (module.exports).

// ---- Task 1: constants (grid size, row letters, fleet) ----
const SIZE = 10;
const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const FLEET = Object.freeze([
  { name: 'Carrier', size: 5 },
  { name: 'Battleship', size: 4 },
  { name: 'Cruiser', size: 3 },
  { name: 'Submarine', size: 3 },
  { name: 'Destroyer', size: 2 },
]);

// ---- Task 2: board model ----
// grid[row][col] holds the index of the ship in board.ships, or null if empty.
function createBoard() {
  return {
    grid: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    ships: [],
  };
}

// Coordinates: rows A–J map to 0–9, columns 1–10 map to 0–9.
function parseCoord(text) {
  const m = /^([A-J])(10|[1-9])$/i.exec(String(text).trim());
  if (!m) return null;
  return { row: ROW_LETTERS.indexOf(m[1].toUpperCase()), col: Number(m[2]) - 1 };
}

function toCoord(row, col) {
  return ROW_LETTERS[row] + (col + 1);
}

function isInside(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
}

// ---- Task 3: ship cells and placement validation ----
// 'H' = horizontal (columns increase, e.g. A1, A2); 'V' = vertical (rows increase, e.g. B2, C2).
function getShipCells(row, col, size, orientation) {
  const cells = [];
  for (let i = 0; i < size; i++) {
    cells.push(orientation === 'H' ? { row, col: col + i } : { row: row + i, col });
  }
  return cells;
}

// Rules: horizontal or vertical, fully inside the grid, no overlap (touching is allowed).
function validatePlacement(board, size, row, col, orientation) {
  if (orientation !== 'H' && orientation !== 'V') return { ok: false, reason: 'bad-orientation' };
  const cells = getShipCells(row, col, size, orientation);
  if (!cells.every((c) => isInside(c.row, c.col))) return { ok: false, reason: 'out-of-bounds' };
  if (cells.some((c) => board.grid[c.row][c.col] !== null)) return { ok: false, reason: 'overlap' };
  return { ok: true, cells };
}

function placeShip(board, name, size, row, col, orientation) {
  const check = validatePlacement(board, size, row, col, orientation);
  if (!check.ok) return check;
  const index = board.ships.length;
  board.ships.push({ name, size, cells: check.cells, hits: 0 });
  check.cells.forEach((c) => { board.grid[c.row][c.col] = index; });
  return { ok: true, cells: check.cells };
}

function allShipsPlaced(board) {
  return board.ships.length === FLEET.length;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SIZE, ROW_LETTERS, FLEET,
    createBoard, parseCoord, toCoord, isInside,
    getShipCells, validatePlacement, placeShip, allShipsPlaced,
  };
}
