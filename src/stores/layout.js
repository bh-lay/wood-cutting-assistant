import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'

export const BOARD_GAP_MM = 50

const PIECE_COLORS = [
  '#4ade80','#60a5fa','#f59e0b','#e879f9','#34d399',
  '#fb923c','#a78bfa','#f472b6','#22d3ee','#86efac',
  '#fbbf24','#818cf8','#fb7185','#2dd4bf','#c084fc',
  '#38bdf8','#a3e635','#f97316','#d946ef','#06b6d4',
]

export const useLayoutStore = defineStore('layout', () => {
  const boards    = reactive([])
  const pieces    = reactive([])
  const placements = reactive([])
  const kerfMm    = ref(3)
  const showCutPath = ref(false)
  const unplacedPieceIds = reactive(new Set())

  let nextBoardId     = 1
  let nextPieceId     = 1
  let nextPlacementId = 1

  // ── Board operations ──────────────────────────────────────────────────────────
  function addBoard(width, height) {
    const board = { id: nextBoardId++, width, height }
    boards.push(board)
    return board
  }

  function removeBoard(id) {
    const idx = boards.findIndex(b => b.id === id)
    if (idx !== -1) boards.splice(idx, 1)
    for (let i = placements.length - 1; i >= 0; i--) {
      if (placements[i].boardId === id) placements.splice(i, 1)
    }
  }

  // ── Piece operations ──────────────────────────────────────────────────────────
  function addPiece(width, height, qty, label) {
    const color = PIECE_COLORS[(nextPieceId - 1) % PIECE_COLORS.length]
    const piece = { id: nextPieceId++, width, height, qty, label: label || '', color }
    pieces.push(piece)
    return piece
  }

  function removePiece(id) {
    const idx = pieces.findIndex(p => p.id === id)
    if (idx !== -1) pieces.splice(idx, 1)
    for (let i = placements.length - 1; i >= 0; i--) {
      if (placements[i].pieceId === id) placements.splice(i, 1)
    }
    unplacedPieceIds.delete(id)
  }

  function updatePieceQty(id, qty) {
    const piece = pieces.find(p => p.id === id)
    if (!piece) return
    const newQty = Math.max(1, qty)
    const placed = placements.filter(p => p.pieceId === id)
    // If qty decreased below placed count, remove excess placements (last placed first)
    const excess = placed.length - newQty
    if (excess > 0) {
      const toRemove = placed.slice(-excess)
      for (const pl of toRemove) {
        const idx = placements.indexOf(pl)
        if (idx !== -1) placements.splice(idx, 1)
      }
    }
    piece.qty = newQty
  }

  // ── Placement operations ──────────────────────────────────────────────────────
  function addPlacement(boardId, pieceId, x, y, rotated = false) {
    const pl = { id: nextPlacementId++, boardId, pieceId, x, y, rotated }
    placements.push(pl)
    return pl
  }

  function removePlacement(id) {
    const pl = placements.find(p => p.id === id)
    if (!pl) return
    const idx = placements.indexOf(pl)
    placements.splice(idx, 1)
    const piece = pieces.find(p => p.id === pl.pieceId)
    if (piece) {
      piece.qty -= 1
      if (piece.qty <= 0) {
        const pi = pieces.indexOf(piece)
        pieces.splice(pi, 1)
        unplacedPieceIds.delete(pl.pieceId)
      }
    }
  }

  function clearPlacements() {
    placements.splice(0)
    unplacedPieceIds.clear()
  }

  // ── Geometry helpers ──────────────────────────────────────────────────────────
  function getPlacementRect(pl) {
    const piece = pieces.find(p => p.id === pl.pieceId)
    if (!piece) return null
    const w = pl.rotated ? piece.height : piece.width
    const h = pl.rotated ? piece.width  : piece.height
    return { x: pl.x, y: pl.y, w, h }
  }

  function getBoardWorldX(boardId) {
    let x = 0
    for (const b of boards) {
      if (b.id === boardId) return x
      x += b.width + BOARD_GAP_MM
    }
    return 0
  }

  function getTotalWorldWidth() {
    if (boards.length === 0) return 0
    let w = 0
    for (const b of boards) w += b.width + BOARD_GAP_MM
    return w - BOARD_GAP_MM
  }

  function getTotalWorldHeight() {
    return boards.reduce((m, b) => Math.max(m, b.height), 0)
  }

  function rectsOverlap(r1, r2) {
    return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x &&
           r1.y < r2.y + r2.h && r1.y + r1.h > r2.y
  }

  function placementFitsOnBoard(pl, board) {
    const r = getPlacementRect(pl)
    if (!r) return false
    return r.x >= 0 && r.y >= 0 &&
           r.x + r.w <= board.width &&
           r.y + r.h <= board.height
  }

  function placementOverlapsOthers(pl) {
    const r = getPlacementRect(pl)
    if (!r) return null
    for (const other of placements) {
      if (other.id === pl.id || other.boardId !== pl.boardId) continue
      const or = getPlacementRect(other)
      if (or && rectsOverlap(r, or)) return or
    }
    return null
  }

  // ── Stats ─────────────────────────────────────────────────────────────────────
  function getStats() {
    return boards.map(board => {
      const pls = placements.filter(p => p.boardId === board.id)
      const usedArea = pls.reduce((sum, pl) => {
        const r = getPlacementRect(pl)
        return sum + (r ? r.w * r.h : 0)
      }, 0)
      const totalArea = board.width * board.height
      const pct = totalArea > 0 ? (usedArea / totalArea * 100) : 0
      return { board, usedArea, totalArea, pct }
    })
  }

  // ── Serialize / Deserialize ───────────────────────────────────────────────────
  function serialize() {
    return JSON.stringify({
      version: 1,
      boards: boards.map(b => ({ ...b })),
      pieces: pieces.map(p => ({ ...p })),
      placements: placements.map(p => ({ ...p })),
      nextBoardId,
      nextPieceId,
      nextPlacementId,
      kerfMm: kerfMm.value,
    }, null, 2)
  }

  function deserialize(json) {
    const data = JSON.parse(json)
    if (!data.version || !Array.isArray(data.boards) || !Array.isArray(data.pieces)) {
      throw new Error('Invalid format')
    }
    boards.splice(0, boards.length, ...data.boards)
    pieces.splice(0, pieces.length, ...data.pieces)
    placements.splice(0, placements.length, ...(data.placements || []))
    nextBoardId     = data.nextBoardId     || 1
    nextPieceId     = data.nextPieceId     || 1
    nextPlacementId = data.nextPlacementId || 1
    kerfMm.value    = data.kerfMm ?? 3
    unplacedPieceIds.clear()
    showCutPath.value = false
  }

  return {
    boards, pieces, placements, kerfMm, showCutPath, unplacedPieceIds,
    addBoard, removeBoard,
    addPiece, removePiece, updatePieceQty,
    addPlacement, removePlacement, clearPlacements,
    getPlacementRect, getBoardWorldX, getTotalWorldWidth, getTotalWorldHeight,
    rectsOverlap, placementFitsOnBoard, placementOverlapsOthers,
    getStats, serialize, deserialize,
  }
})
