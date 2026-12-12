// The drowned road: a branching chart of 15 rows of waypoints ending at the
// Drowned Sun. Rows run bottom (the shore) to top (the boss). Every node
// links forward to one or two nodes in the next row, so a crossing is a real
// choice of risks: elites and treasure off the safe line, rest before the end.

export const ROWS = 15;
export const COLS = 7;

export const NODE_TYPES = {
  battle: { icon: 'swords', label: 'Battle' },
  elite: { icon: 'skull', label: 'Elite' },
  rest: { icon: 'camp', label: 'Rest' },
  shop: { icon: 'coin', label: 'Shop' },
  event: { icon: 'question', label: 'Unknown' },
  treasure: { icon: 'chest', label: 'Treasure' },
  boss: { icon: 'sun', label: 'The Drowned Sun' },
};

/**
 * Generate the chart. Node positions are in a 1000x760 design space; render.js
 * scales them to the stage. Returns { nodes: Map(id -> node), rows: [[ids]] }.
 */
export function generateMap(rng) {
  const nodes = new Map();
  const rows = [];
  let nextId = 0;

  for (let row = 0; row < ROWS; row += 1) {
    const ids = [];
    if (row === ROWS - 1) {
      // The boss sits alone at the top; every road ends there.
      const id = nextId++;
      nodes.set(id, makeNode(id, row, 3, 'boss', rng));
      ids.push(id);
    } else {
      const count = row === 0 ? rng.int(3, 4) : rng.int(2, 4);
      const cols = new Set();
      while (cols.size < count) cols.add(rng.int(0, COLS - 1));
      for (const col of [...cols].sort((a, b) => a - b)) {
        const id = nextId++;
        nodes.set(id, makeNode(id, row, col, 'battle', rng));
        ids.push(id);
      }
    }
    rows.push(ids);
  }

  // Link each node forward to the nearest one or two nodes in the next row.
  for (let row = 0; row < ROWS - 1; row += 1) {
    const here = rows[row].map((id) => nodes.get(id));
    const above = rows[row + 1].map((id) => nodes.get(id));
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const reach = sorted.filter((n) => Math.abs(n.col - node.col) <= 2);
      const targets = reach.length ? reach : [sorted[0]];
      node.next.push(targets[0].id);
      if (targets.length > 1 && rng.chance(0.55)) node.next.push(targets[1].id);
    }
    // No orphan above: every node in the next row needs a way in.
    for (const target of above) {
      const hasIn = here.some((n) => n.next.includes(target.id));
      if (!hasIn) {
        const nearest = [...here].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }

  assignTypes(rng, nodes, rows);
  return { nodes, rows };
}

function makeNode(id, row, col, type, rng) {
  const x = 90 + col * 137 + rng.range(-26, 26);
  const y = 700 - row * 44 + rng.range(-6, 6);
  return { id, row, col, x, y: row === ROWS - 1 ? 78 : y, type, next: [], visited: false };
}

function assignTypes(rng, nodes, rows) {
  const counts = { elite: 0, shop: 0, rest: 0, treasure: 0 };
  for (let row = 1; row < ROWS - 1; row += 1) {
    for (const id of rows[row]) {
      const node = nodes.get(id);
      if (row === ROWS - 2) { node.type = 'rest'; counts.rest += 1; continue; }
      if (row === 7) { node.type = 'treasure'; counts.treasure += 1; continue; }
      const weights = [['battle', 46], ['event', 20]];
      if (row >= 4) weights.push(['elite', 11], ['rest', 12], ['shop', 9]);
      if (row >= 5) weights.push(['treasure', 5]);
      node.type = rng.weighted(weights);
      if (counts[node.type] !== undefined) counts[node.type] += 1;
    }
  }
  // Guarantee the road offers real choices: at least two shops, rests and elites.
  const convertible = [...nodes.values()].filter(
    (n) => n.type === 'battle' && n.row >= 4 && n.row < ROWS - 2,
  );
  rng.shuffle(convertible);
  for (const [type, want] of [['shop', 2], ['rest', 2], ['elite', 2]]) {
    while (counts[type] < want && convertible.length) {
      const node = convertible.pop();
      node.type = type;
      counts[type] += 1;
    }
  }
}

/** Ids the keeper may travel to next: row 0 at the shore, else the current node's links. */
export function reachableIds(map, posId) {
  if (posId === null || posId === undefined) return [...map.rows[0]];
  return [...map.nodes.get(posId).next];
}
