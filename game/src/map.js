// The Ashwater road: 8 landings of branching rooms, then the bell landing that ends the run.
export const ROOM_TYPES = {
  fight:    { icon: 'X', label: 'FIGHT',    color: '#e4572e' },
  elite:    { icon: '!', label: 'ELITE',    color: '#b83a5e' },
  rest:     { icon: '+', label: 'REST',     color: '#3f9d63' },
  event:    { icon: '?', label: 'EVENT',    color: '#8a6fd6' },
  shop:     { icon: '$', label: 'SHOP',     color: '#c9a227' },
  treasure: { icon: '*', label: 'TREASURE', color: '#e0b64f' },
  boss:     { icon: 'B', label: 'THE BELL', color: '#d7263d' },
};

export const LANDINGS = ['Mudgate', 'Reedmarket', 'Sunk Chapel', 'Eel Steps', 'Cratefall',
  'Widow\u2019s Bend', 'Oilskin Row', 'Last Lantern', 'The Drowned Bell'];

// Rows 0..7 hold 2-3 rooms each; row 8 is the boss alone. Edges only reach the next row.
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    const count = r === 0 ? 2 : rng.int(2, 3);
    const row = [];
    for (let c = 0; c < count; c++) row.push({ row: r, col: c, type: roomTypeFor(rng, r), next: [], done: false });
    rows.push(row);
  }
  rows.push([{ row: 8, col: 0, type: 'boss', next: [], done: false }]);
  for (let r = 0; r < 8; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1].filter((n) => Math.abs(n.col - node.col) <= 1);
      node.next = targets.length ? targets.map((n) => n.col) : [0];
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const above of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(above.col))) {
        const nearest = rows[r].reduce((a, b) => (Math.abs(b.col - above.col) < Math.abs(a.col - above.col) ? b : a));
        nearest.next.push(above.col);
      }
    }
  }
  return rows;
}

function roomTypeFor(rng, row) {
  if (row === 0) return 'fight';
  if (row === 7) return rng.pick(['rest', 'shop', 'elite']);
  const roll = rng.next();
  if (roll < 0.42) return 'fight';
  if (roll < 0.55) return 'event';
  if (roll < 0.68) return 'elite';
  if (roll < 0.80) return 'rest';
  if (roll < 0.92) return 'shop';
  return 'treasure';
}

// Rooms the ferry can reach next: row 0 at the start, then whatever the current room points to.
export function reachableRooms(map, current) {
  if (!current) return map[0];
  return map[current.row + 1].filter((n) => current.next.includes(n.col));
}
