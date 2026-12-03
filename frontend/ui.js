// ui.js — DOM rendering and click handling. All rules live in game.js.

// ---- Task 4: UI state for the placement phase ----
// If backend/game.js failed to load, createBoard is missing; show an error instead of hanging on "Loading…".
let humanBoard = typeof createBoard === 'function' ? createBoard() : null;
let shipIndex = 0;        // which ship in FLEET is being placed next
let shipOrientation = 'H';    // 'H' or 'V', toggled by the Rotate button
let hoverCell = null;     // {row, col} under the mouse, for the preview

const $ = (id) => document.getElementById(id);

// ---- Task 5: build a labeled 10x10 grid (header 1–10, row labels A–J) ----
function buildGrid(tableEl, { onClick, onHover } = {}) {
  tableEl.innerHTML = '';
  const head = tableEl.insertRow();
  head.appendChild(document.createElement('th'));
  for (let c = 0; c < SIZE; c++) {
    const th = document.createElement('th');
    th.textContent = c + 1;
    head.appendChild(th);
  }
  for (let r = 0; r < SIZE; r++) {
    const tr = tableEl.insertRow();
    const th = document.createElement('th');
    th.textContent = ROW_LETTERS[r];
    tr.appendChild(th);
    for (let c = 0; c < SIZE; c++) {
      const td = tr.insertCell();
      td.className = 'cell';
      td.dataset.row = r;
      td.dataset.col = c;
      td.title = toCoord(r, c);
      if (onClick) td.addEventListener('click', () => onClick(r, c));
      if (onHover) td.addEventListener('mouseenter', () => onHover(r, c));
    }
  }
  if (onHover) tableEl.addEventListener('mouseleave', () => onHover(null, null));
}

function cellEl(tableEl, r, c) {
  return tableEl.querySelector(`td[data-row="${r}"][data-col="${c}"]`);
}

// ---- Task 6: render your fleet + placement preview ----
function renderPlayerGrid() {
  const table = $('player-grid');
  table.querySelectorAll('td.cell').forEach((td) => {
    td.classList.remove('ship', 'preview-ok', 'preview-bad');
    if (humanBoard.grid[td.dataset.row][td.dataset.col] !== null) td.classList.add('ship');
  });

  if (hoverCell && shipIndex < FLEET.length) {
    const { size } = FLEET[shipIndex];
    const ok = validatePlacement(humanBoard, size, hoverCell.row, hoverCell.col, shipOrientation).ok;
    getShipCells(hoverCell.row, hoverCell.col, size, shipOrientation)
      .filter((c) => isInside(c.row, c.col))
      .forEach((c) => cellEl(table, c.row, c.col).classList.add(ok ? 'preview-ok' : 'preview-bad'));
  }
}

function renderStatus(message, kind = 'info') {
  const el = $('status');
  el.className = `alert alert-${kind} mb-0`;
  el.textContent = message;
}

function renderFleetList() {
  $('fleet-list').innerHTML = FLEET.map((s, i) => {
    const state = i < shipIndex ? 'placed' : i === shipIndex ? 'current' : '';
    return `<li class="list-group-item d-flex justify-content-between ${state}">
              <span>${s.name}</span><span class="badge text-bg-secondary">${s.size}</span></li>`;
  }).join('');
  $('orientation-label').textContent = shipOrientation === 'H' ? 'Horizontal' : 'Vertical';
}

function promptNextShip() {
  if (shipIndex < FLEET.length) {
    const s = FLEET[shipIndex];
    renderStatus(`Place your ${s.name} (${s.size}). Click the starting cell — ${shipOrientation === 'H' ? 'extends right' : 'extends down'}.`);
  } else {
    renderStatus('All 5 ships placed! Firing comes in the next iteration.', 'success');
  }
}

function renderAll() {
  renderPlayerGrid();
  renderFleetList();
}

// ---- Task 7: event handlers (click to place, Rotate, Reset) ----
function onPlayerCellClick(row, col) {
  if (shipIndex >= FLEET.length) return;
  const s = FLEET[shipIndex];
  const result = placeShip(humanBoard, s.name, s.size, row, col, shipOrientation);
  if (!result.ok) {
    const why = result.reason === 'overlap' ? 'it overlaps another ship' : 'it leaves the grid';
    renderStatus(`Can't place the ${s.name} at ${toCoord(row, col)}: ${why}.`, 'warning');
    return;
  }
  shipIndex++;
  renderAll();
  promptNextShip();
}

function onPlayerCellHover(row, col) {
  hoverCell = row === null ? null : { row, col };
  renderPlayerGrid();
}

function rotate() {
  shipOrientation = shipOrientation === 'H' ? 'V' : 'H';
  renderAll();
  promptNextShip();
}

function resetPlacement() {
  humanBoard = createBoard();
  shipIndex = 0;
  renderAll();
  promptNextShip();
}

document.addEventListener('DOMContentLoaded', () => {
  if (!humanBoard) {
    renderStatus('Error: could not load backend/game.js. Open index.html from the project root.', 'danger');
    return;
  }
  buildGrid($('player-grid'), { onClick: onPlayerCellClick, onHover: onPlayerCellHover });
  buildGrid($('enemy-grid')); // not interactive yet (iteration 2)
  $('rotate-btn').addEventListener('click', rotate);
  $('reset-btn').addEventListener('click', resetPlacement);
  document.addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') rotate(); });
  renderAll();
  promptNextShip();
});
