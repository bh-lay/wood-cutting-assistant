// Guillotine Bin Packing — Best Short Side Fit (BSSF) heuristic.
// Tracks a list of free rectangles and splits each one after placement.
// Handles non-uniform piece heights correctly (no "shelf height" problem).

function guillotineSplit(fr, pw, ph) {
  // Short Axis Rule: split along the shorter leftover dimension to keep
  // free rects as square as possible, which leaves better space for future pieces.
  const rects = [];
  const leftoverW = fr.w - pw;  // horizontal leftover
  const leftoverH = fr.h - ph;  // vertical leftover

  if (leftoverW < leftoverH) {
    // Narrow horizontal leftover → take it as a small right strip;
    // give the full width to the top strip.
    if (leftoverW > 0) rects.push({ x: fr.x + pw, y: fr.y,      w: leftoverW, h: ph });
    if (leftoverH > 0) rects.push({ x: fr.x,      y: fr.y + ph, w: fr.w,      h: leftoverH });
  } else {
    // Narrow vertical leftover → take it as a small top strip;
    // give the full height to the right strip.
    if (leftoverW > 0) rects.push({ x: fr.x + pw, y: fr.y,      w: leftoverW, h: fr.h });
    if (leftoverH > 0) rects.push({ x: fr.x,      y: fr.y + ph, w: pw,        h: leftoverH });
  }
  return rects;
}

function guillotineLayout(board, items) {
  // items: [{pieceId, width, height, unplaced}]
  // Modifies item.unplaced = true for items that couldn't fit.
  // Returns [{pieceId, x, y, rotated}] for placed items.

  const placed    = [];
  let   freeRects = [{ x: 0, y: 0, w: board.width, h: board.height }];

  for (const item of items) {
    let bestScore   = Infinity;
    let bestFr      = null;
    let bestFrIdx   = -1;
    let bestRotated = false;

    const kerf = (typeof state !== 'undefined' && state.kerfMm) || 0;

    // BSSF pass WITH kerf gap reserved
    for (let i = 0; i < freeRects.length; i++) {
      const fr = freeRects[i];
      for (const rotated of [false, true]) {
        const pw = rotated ? item.height : item.width;
        const ph = rotated ? item.width  : item.height;
        if (pw + kerf <= fr.w && ph + kerf <= fr.h) {
          const score = Math.min(fr.w - pw - kerf, fr.h - ph - kerf);
          if (score < bestScore) {
            bestScore   = score;
            bestFr      = fr;
            bestFrIdx   = i;
            bestRotated = rotated;
          }
        }
      }
    }

    // Fallback pass WITHOUT kerf (piece at board boundary, no room for kerf gap)
    if (bestFr === null) {
      for (let i = 0; i < freeRects.length; i++) {
        const fr = freeRects[i];
        for (const rotated of [false, true]) {
          const pw = rotated ? item.height : item.width;
          const ph = rotated ? item.width  : item.height;
          if (pw <= fr.w && ph <= fr.h) {
            const score = Math.min(fr.w - pw, fr.h - ph);
            if (score < bestScore) {
              bestScore   = score;
              bestFr      = fr;
              bestFrIdx   = i;
              bestRotated = rotated;
            }
          }
        }
      }
    }

    if (bestFr === null) {
      item.unplaced = true;
      continue;
    }

    const pw = bestRotated ? item.height : item.width;
    const ph = bestRotated ? item.width  : item.height;

    placed.push({ pieceId: item.pieceId, x: bestFr.x, y: bestFr.y, rotated: bestRotated });

    // Consume (pw + kerf) × (ph + kerf) so the saw gap is reserved in free space
    const slotW = Math.min(pw + kerf, bestFr.w);
    const slotH = Math.min(ph + kerf, bestFr.h);
    const newRects = guillotineSplit(bestFr, slotW, slotH);
    freeRects.splice(bestFrIdx, 1, ...newRects);
  }

  return placed;
}

// ── Multi-strategy auto layout ────────────────────────────────────────────────
// Tries several sort orders and rotation preferences, returns the attempt with
// the highest utilization (fewest unplaced pieces, then most placed area).

function buildItems() {
  const items = [];
  for (const piece of state.pieces) {
    for (let i = 0; i < piece.qty; i++) {
      items.push({ pieceId: piece.id, width: piece.width, height: piece.height, unplaced: false });
    }
  }
  return items;
}

function cloneItems(items) {
  return items.map(it => ({ ...it, unplaced: false }));
}

function tryStrategy(items) {
  // Returns { placements: [{boardId, pieceId, x, y, rotated}], unplacedIds: Set, placedArea }
  let remaining = cloneItems(items);
  const placements = [];

  for (const board of state.boards) {
    if (remaining.length === 0) break;
    remaining.forEach(it => { it.unplaced = false; });
    const placed = guillotineLayout(board, remaining);
    for (const p of placed) {
      const piece = state.pieces.find(pc => pc.id === p.pieceId);
      const pw = p.rotated ? piece.height : piece.width;
      const ph = p.rotated ? piece.width  : piece.height;
      placements.push({ boardId: board.id, pieceId: p.pieceId, x: p.x, y: p.y, rotated: p.rotated, area: pw * ph });
    }
    remaining = remaining.filter(it => it.unplaced);
  }

  const unplacedIds = new Set(remaining.map(it => it.pieceId));
  const placedArea  = placements.reduce((s, p) => s + p.area, 0);
  return { placements, unplacedIds, placedArea, unplacedCount: remaining.length };
}

// Returns a shuffled copy using a seeded-like deterministic approach
function sortedBy(items, fn) {
  return [...items].sort(fn);
}

function runAutoLayout() {
  state.clearPlacements();
  if (state.pieces.length === 0 || state.boards.length === 0) return 0;

  const base = buildItems();

  // 12 strategies: different sort keys × orientation hints
  const strategies = [
    // Area-based
    it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height)),         // 1 area DESC
    it => sortedBy(it, (a, b) => (a.width * a.height) - (b.width * b.height)),         // 2 area ASC
    // Short-side / long-side
    it => sortedBy(it, (a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height)),  // 3 max-side DESC
    it => sortedBy(it, (a, b) => Math.min(b.width, b.height) - Math.min(a.width, a.height)),  // 4 min-side DESC
    // Perimeter
    it => sortedBy(it, (a, b) => (b.width + b.height) - (a.width + a.height)),         // 5 perimeter DESC
    it => sortedBy(it, (a, b) => (a.width + a.height) - (b.width + b.height)),         // 6 perimeter ASC
    // Width / height primary
    it => sortedBy(it, (a, b) => b.width  - a.width  || b.height - a.height),          // 7 width DESC
    it => sortedBy(it, (a, b) => b.height - a.height || b.width  - a.width),           // 8 height DESC
    // Square-first (closest to 1:1 aspect ratio)
    it => sortedBy(it, (a, b) => {
      const ra = Math.max(a.width, a.height) / Math.min(a.width, a.height);
      const rb = Math.max(b.width, b.height) / Math.min(b.width, b.height);
      return ra - rb;
    }),                                                                                  // 9 most-square first
    // Tall-first (portrait pieces)
    it => sortedBy(it, (a, b) => (b.height - b.width) - (a.height - a.width)),         // 10 portrait DESC
    // Area DESC with swap width↔height (force landscape orientation into input)
    it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height))
           .map(it => ({ ...it, width: Math.max(it.width, it.height), height: Math.min(it.width, it.height) })), // 11 area DESC, landscape-biased
    // Area DESC with portrait-biased
    it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height))
           .map(it => ({ ...it, width: Math.min(it.width, it.height), height: Math.max(it.width, it.height) })), // 12 area DESC, portrait-biased
  ];

  let best = null;

  for (const stratFn of strategies) {
    const items   = stratFn(base);
    const result  = tryStrategy(items);
    if (
      best === null ||
      result.unplacedCount < best.unplacedCount ||
      (result.unplacedCount === best.unplacedCount && result.placedArea > best.placedArea)
    ) {
      best = result;
    }
  }

  // Apply the best result to state
  for (const p of best.placements) {
    state.addPlacement(p.boardId, p.pieceId, p.x, p.y, p.rotated);
  }

  state.unplacedPieceIds = best.unplacedIds;
  return best.unplacedCount;
}
