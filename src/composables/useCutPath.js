import { useLayoutStore } from '../stores/layout.js'

// Merge coordinates within `gap` of each other into a single midpoint.
// This collapses the two edges of a kerf gap into one centered cut line.
function mergeNearby(coords, gap) {
  const sorted = [...coords].sort((a, b) => a - b)
  const merged = []
  let i = 0
  while (i < sorted.length) {
    if (i + 1 < sorted.length && sorted[i + 1] - sorted[i] <= gap) {
      merged.push((sorted[i] + sorted[i + 1]) / 2)
      i += 2
    } else {
      merged.push(sorted[i])
      i++
    }
  }
  return merged
}

export function useCutPath() {
  function generateCutLines(board) {
    const store = useLayoutStore()
    const pls = store.placements.filter(p => p.boardId === board.id)
    if (pls.length === 0) return []

    const kerf = store.kerfMm || 0

    const xRaw = new Set([0, board.width])
    const yRaw = new Set([0, board.height])

    for (const pl of pls) {
      const r = store.getPlacementRect(pl)
      if (!r) continue
      xRaw.add(r.x)
      xRaw.add(r.x + r.w)
      yRaw.add(r.y)
      yRaw.add(r.y + r.h)
    }

    // Collapse each kerf gap (pair of edges within kerf distance) into one center line
    const xCoords = mergeNearby(xRaw, kerf)
    const yCoords = mergeNearby(yRaw, kerf)

    const lines = []

    for (const x of xCoords) {
      if (x === 0 || x === board.width) continue
      const isThrough = !pls.some(pl => {
        const r = store.getPlacementRect(pl)
        return r && r.x < x && r.x + r.w > x
      })
      lines.push({ type: 'v', pos: x, isThrough })
    }

    for (const y of yCoords) {
      if (y === 0 || y === board.height) continue
      const isThrough = !pls.some(pl => {
        const r = store.getPlacementRect(pl)
        return r && r.y < y && r.y + r.h > y
      })
      lines.push({ type: 'h', pos: y, isThrough })
    }

    // Order: through-vertical → through-horizontal → partial-vertical → partial-horizontal
    // Within each group, sort by position (left→right, top→bottom)
    const rank = l => (l.isThrough ? 0 : 2) + (l.type === 'v' ? 0 : 1)
    lines.sort((a, b) => {
      const dr = rank(a) - rank(b)
      return dr !== 0 ? dr : a.pos - b.pos
    })
    return lines
  }

  return { generateCutLines }
}
