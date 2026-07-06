// Generates cut lines from placement layout.
// Strategy: collect all unique edge coordinates, classify as through-cuts
// (spanning entire board) or partial cuts, and order through-cuts first.

function generateCutLines(board) {
  const pls = state.placements.filter(p => p.boardId === board.id);
  if (pls.length === 0) return [];

  const xs = new Set();
  const ys = new Set();

  for (const pl of pls) {
    const r = state.getPlacementRect(pl);
    if (!r) continue;
    if (r.x > 0)              xs.add(r.x);
    if (r.x + r.w < board.width)  xs.add(r.x + r.w);
    if (r.y > 0)              ys.add(r.y);
    if (r.y + r.h < board.height) ys.add(r.y + r.h);
  }

  const lines = [];

  // Vertical cuts (x = constant)
  for (const x of xs) {
    const isThrough = !pls.some(pl => {
      const r = state.getPlacementRect(pl);
      return r && r.x < x && r.x + r.w > x;
    });
    lines.push({ type: 'v', pos: x, isThrough });
  }

  // Horizontal cuts (y = constant)
  for (const y of ys) {
    const isThrough = !pls.some(pl => {
      const r = state.getPlacementRect(pl);
      return r && r.y < y && r.y + r.h > y;
    });
    lines.push({ type: 'h', pos: y, isThrough });
  }

  // Sort: through-cuts first, then by position
  lines.sort((a, b) => {
    if (a.isThrough !== b.isThrough) return a.isThrough ? -1 : 1;
    return a.pos - b.pos;
  });

  return lines;
}
