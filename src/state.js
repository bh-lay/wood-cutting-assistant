const PIECE_COLORS = [
  '#4ade80','#60a5fa','#f59e0b','#e879f9','#34d399',
  '#fb923c','#a78bfa','#f472b6','#22d3ee','#86efac',
  '#fbbf24','#818cf8','#fb7185','#2dd4bf','#c084fc',
  '#38bdf8','#a3e635','#f97316','#d946ef','#06b6d4',
];

const BOARD_GAP_MM = 50;

const state = {
  boards: [],       // { id, width, height }
  pieces: [],       // { id, width, height, qty, label, color }
  placements: [],   // { id, boardId, pieceId, x, y, rotated }
  nextBoardId: 1,
  nextPieceId: 1,
  nextPlacementId: 1,
  showCutPath: false,
  kerfMm: 3,
  unplacedPieceIds: new Set(),

  // ── Board operations ──────────────────────────────────────────
  addBoard(width, height) {
    const board = { id: this.nextBoardId++, width, height };
    this.boards.push(board);
    return board;
  },

  removeBoard(id) {
    this.boards = this.boards.filter(b => b.id !== id);
    this.placements = this.placements.filter(p => p.boardId !== id);
  },

  // ── Piece operations ──────────────────────────────────────────
  addPiece(width, height, qty, label) {
    const color = PIECE_COLORS[(this.nextPieceId - 1) % PIECE_COLORS.length];
    const piece = { id: this.nextPieceId++, width, height, qty, label: label || '', color };
    this.pieces.push(piece);
    return piece;
  },

  removePiece(id) {
    this.pieces = this.pieces.filter(p => p.id !== id);
    this.placements = this.placements.filter(p => p.pieceId !== id);
    this.unplacedPieceIds.delete(id);
  },

  updatePieceQty(id, qty) {
    const piece = this.pieces.find(p => p.id === id);
    if (piece) piece.qty = Math.max(1, qty);
  },

  // ── Placement operations ──────────────────────────────────────
  addPlacement(boardId, pieceId, x, y, rotated = false) {
    const pl = { id: this.nextPlacementId++, boardId, pieceId, x, y, rotated };
    this.placements.push(pl);
    return pl;
  },

  removePlacement(id) {
    this.placements = this.placements.filter(p => p.id !== id);
  },

  clearPlacements() {
    this.placements = [];
    this.unplacedPieceIds.clear();
  },

  // ── Geometry helpers ──────────────────────────────────────────
  getPlacementRect(pl) {
    const piece = this.pieces.find(p => p.id === pl.pieceId);
    if (!piece) return null;
    const w = pl.rotated ? piece.height : piece.width;
    const h = pl.rotated ? piece.width : piece.height;
    return { x: pl.x, y: pl.y, w, h };
  },

  getBoardWorldX(boardId) {
    let x = 0;
    for (const b of this.boards) {
      if (b.id === boardId) return x;
      x += b.width + BOARD_GAP_MM;
    }
    return 0;
  },

  getTotalWorldWidth() {
    if (this.boards.length === 0) return 0;
    let w = 0;
    for (const b of this.boards) w += b.width + BOARD_GAP_MM;
    return w - BOARD_GAP_MM;
  },

  getTotalWorldHeight() {
    return this.boards.reduce((m, b) => Math.max(m, b.height), 0);
  },

  rectsOverlap(r1, r2) {
    return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x &&
           r1.y < r2.y + r2.h && r1.y + r1.h > r2.y;
  },

  placementFitsOnBoard(pl, board) {
    const r = this.getPlacementRect(pl);
    if (!r) return false;
    return r.x >= 0 && r.y >= 0 &&
           r.x + r.w <= board.width &&
           r.y + r.h <= board.height;
  },

  placementOverlapsOthers(pl) {
    const r = this.getPlacementRect(pl);
    if (!r) return null;
    for (const other of this.placements) {
      if (other.id === pl.id || other.boardId !== pl.boardId) continue;
      const or = this.getPlacementRect(other);
      if (or && this.rectsOverlap(r, or)) return or;
    }
    return null;
  },

  // ── Stats ─────────────────────────────────────────────────────
  getStats() {
    return this.boards.map(board => {
      const pls = this.placements.filter(p => p.boardId === board.id);
      const usedArea = pls.reduce((sum, pl) => {
        const r = this.getPlacementRect(pl);
        return sum + (r ? r.w * r.h : 0);
      }, 0);
      const totalArea = board.width * board.height;
      const pct = totalArea > 0 ? (usedArea / totalArea * 100) : 0;
      return { board, usedArea, totalArea, pct };
    });
  },

  // ── Serialize / Deserialize ───────────────────────────────────
  serialize() {
    return JSON.stringify({
      version: 1,
      boards: this.boards,
      pieces: this.pieces,
      placements: this.placements,
      nextBoardId: this.nextBoardId,
      nextPieceId: this.nextPieceId,
      nextPlacementId: this.nextPlacementId,
      kerfMm: this.kerfMm,
    }, null, 2);
  },

  deserialize(json) {
    const data = JSON.parse(json);
    if (!data.version || !Array.isArray(data.boards) || !Array.isArray(data.pieces)) {
      throw new Error('Invalid format');
    }
    this.boards = data.boards;
    this.pieces = data.pieces;
    this.placements = data.placements || [];
    this.nextBoardId = data.nextBoardId || 1;
    this.nextPieceId = data.nextPieceId || 1;
    this.nextPlacementId = data.nextPlacementId || 1;
    this.kerfMm = data.kerfMm ?? 3;
    this.unplacedPieceIds.clear();
    this.showCutPath = false;
  },
};
