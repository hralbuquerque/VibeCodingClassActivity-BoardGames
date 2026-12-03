// Iteration 1 tests: grid, coordinates, and ship placement (README reference check).
const {
  SIZE, FLEET, createBoard, parseCoord, toCoord, placeShip, validatePlacement, allShipsPlaced,
} = require('../backend/game');

// Helper: place a ship using "A1"-style coordinates.
function place(board, name, size, coord, orientation) {
  const { row, col } = parseCoord(coord);
  return placeShip(board, name, size, row, col, orientation);
}
const names = (cells) => cells.map((c) => toCoord(c.row, c.col));

describe('grid and fleet', () => {
  test('grid is 10x10 and starts empty', () => {
    const b = createBoard();
    expect(SIZE).toBe(10);
    expect(b.grid).toHaveLength(10);
    b.grid.forEach((row) => expect(row).toEqual(Array(10).fill(null)));
  });

  test('fleet has 5 ships totaling 17 cells', () => {
    expect(FLEET.map((s) => [s.name, s.size])).toEqual([
      ['Carrier', 5], ['Battleship', 4], ['Cruiser', 3], ['Submarine', 3], ['Destroyer', 2],
    ]);
    expect(FLEET.reduce((n, s) => n + s.size, 0)).toBe(17);
  });

  test('coordinates A1 and J10 map to the grid corners', () => {
    expect(parseCoord('A1')).toEqual({ row: 0, col: 0 });
    expect(parseCoord('J10')).toEqual({ row: 9, col: 9 });
    expect(parseCoord('K1')).toBeNull();
    expect(parseCoord('A11')).toBeNull();
    expect(toCoord(9, 9)).toBe('J10');
  });
});

describe('README reference check: placement', () => {
  test('Destroyer placed horizontally at A1 occupies A1 and A2', () => {
    const b = createBoard();
    const r = place(b, 'Destroyer', 2, 'A1', 'H');
    expect(r.ok).toBe(true);
    expect(names(r.cells)).toEqual(['A1', 'A2']);
  });

  test('Carrier placed horizontally starting at A9 is illegal (leaves the grid)', () => {
    const b = createBoard();
    const r = place(b, 'Carrier', 5, 'A9', 'H');
    expect(r).toEqual({ ok: false, reason: 'out-of-bounds' });
    expect(b.ships).toHaveLength(0);
  });

  test('Cruiser vertically at A2 overlaps the Destroyer at A1–A2 (illegal)', () => {
    const b = createBoard();
    place(b, 'Destroyer', 2, 'A1', 'H');
    const r = place(b, 'Cruiser', 3, 'A2', 'V');
    expect(r).toEqual({ ok: false, reason: 'overlap' });
    expect(b.ships).toHaveLength(1);
  });

  test('Cruiser vertically at B2 is legal (B2, C2, D2), even though it touches the Destroyer', () => {
    const b = createBoard();
    place(b, 'Destroyer', 2, 'A1', 'H');
    const r = place(b, 'Cruiser', 3, 'B2', 'V');
    expect(r.ok).toBe(true);
    expect(names(r.cells)).toEqual(['B2', 'C2', 'D2']);
  });
});

describe('placement edge cases', () => {
  test('ships ending exactly on the edge are legal; one past the edge is not', () => {
    const b = createBoard();
    expect(place(b, 'Carrier', 5, 'A6', 'H').ok).toBe(true);   // A6..A10
    expect(place(b, 'Battleship', 4, 'G1', 'V').ok).toBe(true); // G1..J1
    expect(place(b, 'Cruiser', 3, 'I5', 'V').reason).toBe('out-of-bounds'); // I5, J5, K5
  });

  test('a failed placement leaves the grid unchanged', () => {
    const b = createBoard();
    place(b, 'Carrier', 5, 'A9', 'H');
    b.grid.forEach((row) => expect(row).toEqual(Array(10).fill(null)));
  });

  test('invalid orientation is rejected', () => {
    expect(validatePlacement(createBoard(), 2, 0, 0, 'D').ok).toBe(false);
  });

  test('allShipsPlaced is true only after all 5 ships', () => {
    const b = createBoard();
    FLEET.forEach((s, i) => {
      expect(allShipsPlaced(b)).toBe(false);
      expect(placeShip(b, s.name, s.size, i, 0, 'H').ok).toBe(true); // one ship per row
    });
    expect(allShipsPlaced(b)).toBe(true);
  });
});
