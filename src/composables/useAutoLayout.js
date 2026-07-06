import { useLayoutStore } from '../stores/layout.js'

// ── Rect utilities ────────────────────────────────────────────────────────────
function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y
}

function isContainedIn(inner, outer) {
  return inner.x >= outer.x && inner.y >= outer.y &&
         inner.x + inner.w <= outer.x + outer.w &&
         inner.y + inner.h <= outer.y + outer.h
}

// ── MAXRECTS layout ───────────────────────────────────────────────────────────
// Maintains all maximal free rectangles — finds packings guillotine cannot.
// scoreType: 'bssf' (Best Short Side Fit) | 'blsf' (Best Long Side Fit)
function maxRectsLayout(board, items, kerf, scoreType) {
  const placed    = []
  let   freeRects = [{ x: 0, y: 0, w: board.width, h: board.height }]

  for (const item of items) {
    let bestScore   = Infinity
    let bestRotated = false
    let bestX = 0, bestY = 0
    let bestKerf = true

    // Pass 1: fit including kerf gap
    for (const fr of freeRects) {
      for (const rotated of [false, true]) {
        const pw = rotated ? item.height : item.width
        const ph = rotated ? item.width  : item.height
        const sw = pw + kerf, sh = ph + kerf
        if (sw <= fr.w && sh <= fr.h) {
          const score = scoreType === 'blsf'
            ? Math.max(fr.w - sw, fr.h - sh)
            : Math.min(fr.w - sw, fr.h - sh)
          if (score < bestScore) {
            bestScore = score; bestRotated = rotated
            bestX = fr.x; bestY = fr.y; bestKerf = true
          }
        }
      }
    }

    // Pass 2: fallback — no kerf (piece at board edge or tight fit)
    if (bestScore === Infinity) {
      for (const fr of freeRects) {
        for (const rotated of [false, true]) {
          const pw = rotated ? item.height : item.width
          const ph = rotated ? item.width  : item.height
          if (pw <= fr.w && ph <= fr.h) {
            const score = scoreType === 'blsf'
              ? Math.max(fr.w - pw, fr.h - ph)
              : Math.min(fr.w - pw, fr.h - ph)
            if (score < bestScore) {
              bestScore = score; bestRotated = rotated
              bestX = fr.x; bestY = fr.y; bestKerf = false
            }
          }
        }
      }
    }

    if (bestScore === Infinity) { item.unplaced = true; continue }

    const pw = bestRotated ? item.height : item.width
    const ph = bestRotated ? item.width  : item.height
    placed.push({ pieceId: item.pieceId, x: bestX, y: bestY, rotated: bestRotated })

    // Placed slot (including kerf so adjacent pieces don't touch)
    const pr = { x: bestX, y: bestY, w: bestKerf ? pw + kerf : pw, h: bestKerf ? ph + kerf : ph }

    // Carve pr out of every overlapping free rect → up to 4 new rects per split
    const next = []
    for (const fr of freeRects) {
      if (!rectsOverlap(fr, pr)) { next.push(fr); continue }
      if (pr.x + pr.w < fr.x + fr.w)
        next.push({ x: pr.x + pr.w,  y: fr.y, w: fr.x + fr.w - pr.x - pr.w, h: fr.h })
      if (pr.x > fr.x)
        next.push({ x: fr.x,         y: fr.y, w: pr.x - fr.x,                h: fr.h })
      if (pr.y + pr.h < fr.y + fr.h)
        next.push({ x: fr.x, y: pr.y + pr.h,  w: fr.w, h: fr.y + fr.h - pr.y - pr.h })
      if (pr.y > fr.y)
        next.push({ x: fr.x, y: fr.y,         w: fr.w, h: pr.y - fr.y })
    }

    // Prune rects fully contained within another (overlap is intentional in MAXRECTS)
    const pruned = []
    outer: for (let i = 0; i < next.length; i++) {
      for (let j = 0; j < next.length; j++) {
        if (i !== j && isContainedIn(next[i], next[j])) continue outer
      }
      pruned.push(next[i])
    }
    freeRects = pruned
  }

  return { placed, freeRects }
}

// ── Seeded PRNG + shuffle ─────────────────────────────────────────────────────
function lcg(seed) {
  return ((seed * 1664525 + 1013904223) & 0x7fffffff) >>> 0
}

function seededShuffle(arr, seed) {
  const a = [...arr]
  let s = seed >>> 0
  for (let i = a.length - 1; i > 0; i--) {
    s = lcg(s)
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildItems(pieces) {
  const items = []
  for (const piece of pieces) {
    for (let i = 0; i < piece.qty; i++) {
      items.push({ pieceId: piece.id, width: piece.width, height: piece.height, unplaced: false })
    }
  }
  return items
}

function sortedBy(items, fn) { return [...items].sort(fn) }

// ── Strategy list: 12 sorts × 2 score types + 80 shuffles × 2 = 184 total ───
const SORT_FNS = [
  it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height)),
  it => sortedBy(it, (a, b) => (a.width * a.height) - (b.width * b.height)),
  it => sortedBy(it, (a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height)),
  it => sortedBy(it, (a, b) => Math.min(b.width, b.height) - Math.min(a.width, a.height)),
  it => sortedBy(it, (a, b) => (b.width + b.height) - (a.width + a.height)),
  it => sortedBy(it, (a, b) => (a.width + a.height) - (b.width + b.height)),
  it => sortedBy(it, (a, b) => b.width  - a.width  || b.height - a.height),
  it => sortedBy(it, (a, b) => b.height - a.height || b.width  - a.width),
  it => sortedBy(it, (a, b) => {
    const ra = Math.max(a.width, a.height) / Math.min(a.width, a.height)
    const rb = Math.max(b.width, b.height) / Math.min(b.width, b.height)
    return ra - rb
  }),
  it => sortedBy(it, (a, b) => (b.height - b.width) - (a.height - a.width)),
  it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height))
         .map(it => ({ ...it, width: Math.max(it.width, it.height), height: Math.min(it.width, it.height) })),
  it => sortedBy(it, (a, b) => (b.width * b.height) - (a.width * a.height))
         .map(it => ({ ...it, width: Math.min(it.width, it.height), height: Math.max(it.width, it.height) })),
]

function buildStrategies() {
  const strategies = []
  for (const fn of SORT_FNS) {
    strategies.push({ prepare: fn, scoreType: 'bssf' })
    strategies.push({ prepare: fn, scoreType: 'blsf' })
  }
  for (let seed = 1; seed <= 80; seed++) {
    strategies.push({ prepare: base => seededShuffle(base, seed), scoreType: 'bssf' })
    strategies.push({ prepare: base => seededShuffle(base, seed), scoreType: 'blsf' })
  }
  return strategies  // 184 total
}

const STRATEGIES = buildStrategies()

// ── Main composable ───────────────────────────────────────────────────────────
export function useAutoLayout() {
  function runAutoLayout() {
    const store = useLayoutStore()
    store.clearPlacements()
    if (store.pieces.length === 0 || store.boards.length === 0) return 0

    const base = buildItems(store.pieces)
    const kerf = store.kerfMm ?? 0

    let best = null

    for (const strat of STRATEGIES) {
      const items = strat.prepare(base)
      const placed = []
      const stratFreeRects = []
      let remaining = items.map(it => ({ ...it, unplaced: false }))

      for (const board of store.boards) {
        if (remaining.length === 0) break
        remaining.forEach(it => { it.unplaced = false })
        const { placed: boardPlaced, freeRects } = maxRectsLayout(board, remaining, kerf, strat.scoreType)
        stratFreeRects.push(...freeRects)
        for (const p of boardPlaced) {
          placed.push({ boardId: board.id, pieceId: p.pieceId, x: p.x, y: p.y, rotated: p.rotated })
        }
        remaining = remaining.filter(it => it.unplaced)
      }

      const unplacedCount = remaining.length
      let largestFree = 0
      for (const fr of stratFreeRects) {
        const a = fr.w * fr.h
        if (a > largestFree) largestFree = a
      }

      if (best === null || unplacedCount < best.unplacedCount ||
          (unplacedCount === best.unplacedCount && largestFree > best.largestFree)) {
        best = { placed, remaining, unplacedCount, largestFree }
      }
    }

    for (const p of best.placed) {
      store.addPlacement(p.boardId, p.pieceId, p.x, p.y, p.rotated)
    }
    store.unplacedPieceIds.clear()
    for (const item of best.remaining) {
      store.unplacedPieceIds.add(item.pieceId)
    }

    return best.unplacedCount
  }

  return { runAutoLayout }
}
