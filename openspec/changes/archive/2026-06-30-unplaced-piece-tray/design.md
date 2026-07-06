## Context

The canvas (`CanvasView.vue`) renders boards and their placements on an HTML5 Canvas using a world-coordinate system (`worldToScreen` / `screenToWorld`). Boards are laid out horizontally; all positions use `(x, y)` in mm world space. The existing drag system tracks `drag.active`, `drag.placementId`, `drag.startBoardId`, etc.

Unplaced pieces are currently tracked via `store.unplacedPieceIds` (a Set of pieceIds set by auto-layout). This is unreliable as a source of truth for the tray — a piece could have qty=4, 3 placed, 1 not, yet the Set marks the whole type as unplaced. The tray will derive its state directly from placement count.

## Goals / Non-Goals

**Goals:**
- Render a tray below the boards with one tile per unplaced piece instance
- Drag a tray tile onto a board → creates a placement with snap support
- Drag a placed piece off all boards (into tray zone) → removes placement, piece returns to tray
- Tray reacts live to all placement changes

**Non-Goals:**
- Sorting or grouping tray tiles
- Scrolling / overflow handling in the tray (all tiles visible at once)
- Touch / mobile drag support

## Decisions

### 1. Tray lives in world coordinates on the canvas

The tray is rendered directly on the canvas in the same world-coordinate system as the boards. It sits at `worldY = getTotalWorldHeight() + TRAY_GAP` (50mm gap).

**Alternative considered**: HTML overlay div with Vue `v-for`. Rejected — mixing two drag systems (canvas events vs native HTML drag) is fragile, and the overlay would need manual sync with canvas pan/zoom.

### 2. Unplaced count derived from `piece.qty - placedCount`

```js
function getUnplacedInstances() {
  const result = []
  for (const piece of store.pieces) {
    const placed = store.placements.filter(p => p.pieceId === piece.id).length
    const n = Math.max(0, piece.qty - placed)
    for (let i = 0; i < n; i++) result.push({ pieceId: piece.id, piece })
  }
  return result
}
```

This is always accurate, regardless of auto-layout history. `store.unplacedPieceIds` continues to be used for sidebar highlighting (no change needed).

### 3. `getTrayRects()` helper — computed in screen space, called by both render and hit-test

To avoid duplicating tray layout math, a single `getTrayRects()` function computes the screen-space bounding box for each tray tile. This function is called in `drawTray()` and in the mousedown hit test. No caching needed — it runs in O(n) where n is the number of unplaced instances.

```js
function getTrayRects() {
  const instances = getUnplacedInstances()
  const trayWorldY = store.getTotalWorldHeight() + TRAY_GAP_MM
  const TILE_PAD = 20  // mm between tiles
  let curX = TILE_PAD
  return instances.map(inst => {
    const { piece } = inst
    const [sx, sy] = worldToScreen(curX, trayWorldY)
    const sw = piece.width * view.scale
    const sh = piece.height * view.scale
    const rect = { ...inst, sx, sy, sw, sh, worldX: curX, worldY: trayWorldY }
    curX += piece.width + TILE_PAD
    return rect
  })
}
```

### 4. Two drag modes: `drag.mode = 'placement' | 'tray'`

The existing drag state is extended with a `mode` field:
- `'placement'`: existing behavior, dragging an existing placement
- `'tray'`: dragging a tile from the tray (no existing placement yet)

For `'tray'` mode, a ghost tile follows the cursor. On mouseup:
- If cursor is over a board: create placement at snapped position; if it fits and doesn't overlap → stays placed
- Otherwise: no-op (tile returns to tray, which re-renders automatically)

```js
drag = reactive({
  active: false,
  mode: 'placement',  // 'placement' | 'tray'
  placementId: null,
  trayPiece: null,    // { pieceId, piece } — used in 'tray' mode
  ghostX: 0, ghostY: 0,  // current screen position for ghost render
  startMX: 0, startMY: 0,
  startPX: 0, startPY: 0, startBoardId: null
})
```

### 5. Drag-to-tray: detect "outside all boards" on mouseup

In the existing `'placement'` mode, when mouseup fires:
- Compute world position of piece center
- If not within any board's bounding rect → remove the placement (returns piece to tray)
- No need for a dedicated "tray drop zone" — anywhere outside boards works

This keeps the interaction simple: drag a piece far enough away from any board and release to "return" it to the tray.

### 6. Ghost rendering for tray drags

During a `'tray'` mode drag, `drawGhost(piece, screenX, screenY)` renders a semi-transparent tile following the cursor. The tile turns slightly more opaque when hovering over a valid board. The actual tray tile is still drawn in the tray (dimmed) so the user can see the source.

### 7. Tray background

A light gray rounded rectangle is drawn behind all tray tiles as a visual container. If no unplaced tiles exist, the tray is hidden entirely.

## Risks / Trade-offs

- **Performance**: `getTrayRects()` calls `store.placements.filter()` per piece — O(pieces × placements). For typical use (< 50 each), negligible.
- **Tray tile overlap**: if many small pieces are unplaced, tiles could extend beyond the canvas viewport. Accepted — user can pan to see them. Wrapping is a future enhancement.
- **Conflict on tray-drop**: uses the existing `store.placementOverlapsOthers` and `store.placementFitsOnBoard` checks, same as existing drag.

## Migration Plan

Drop-in addition to `CanvasView.vue`. No store API changes. The `fitView` call in App.vue should extend to include tray height — update `getTotalWorldHeight` usage in `fitView()` so the view fits boards + tray.

## Open Questions

_(none)_
