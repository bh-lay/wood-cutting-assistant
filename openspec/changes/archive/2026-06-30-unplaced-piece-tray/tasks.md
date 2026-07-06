# Tasks: unplaced-piece-tray

All changes are in `src/components/CanvasView.vue` unless noted.

## Implementation

- [x] **Task 1**: Add tray constants and `getUnplacedInstances()` helper

  At the top of the `<script setup>` block (after existing constants), add:
  ```js
  const TRAY_GAP_MM    = 50   // vertical gap between boards and tray
  const TRAY_TILE_PAD  = 20   // mm between tiles horizontally
  const TRAY_PAD_LEFT  = 20   // mm left offset for first tile
  ```

  Add a pure function (no reactivity needed, called on every render):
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

- [x] **Task 2**: Add `getTrayRects()` — computes screen-space bounding boxes for all tray tiles

  Add this function (after `getUnplacedInstances`):
  ```js
  function getTrayRects() {
    const instances = getUnplacedInstances()
    if (instances.length === 0) return []
    const trayWorldY = store.getTotalWorldHeight() + TRAY_GAP_MM
    let curX = TRAY_PAD_LEFT
    return instances.map(inst => {
      const { piece } = inst
      const [sx, sy] = worldToScreen(curX, trayWorldY)
      const sw = piece.width  * view.scale
      const sh = piece.height * view.scale
      const rect = { ...inst, sx, sy, sw, sh, worldX: curX, worldY: trayWorldY }
      curX += piece.width + TRAY_TILE_PAD
      return rect
    })
  }
  ```

- [x] **Task 3**: Add `drawTray()` and call it from `render()`

  Add `drawTray()` after `drawCutPaths`:
  ```js
  function drawTray() {
    const rects = getTrayRects()
    if (rects.length === 0) return

    // Background strip
    const first = rects[0]
    const last  = rects[rects.length - 1]
    const pad = 12
    const bgX = first.sx - pad
    const bgY = first.sy - pad
    const bgW = (last.sx + last.sw) - first.sx + pad * 2
    const bgH = Math.max(...rects.map(r => r.sh)) + pad * 2
    ctx.save()
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(bgX, bgY, bgW, bgH, 8)
    ctx.fill(); ctx.stroke()

    // Label
    ctx.fillStyle = 'rgba(255,255,255,0.25)'
    ctx.font = `${Math.min(12, Math.max(9, 11))}px system-ui`
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'
    ctx.fillText('未排入碎片', bgX + 4, bgY - 2)
    ctx.restore()

    // Tiles
    for (const r of rects) {
      const isDragging = drag.active && drag.mode === 'tray' && drag.trayPiece?.pieceId === r.pieceId
      ctx.save()
      ctx.globalAlpha = isDragging ? 0.3 : 1
      ctx.fillStyle = r.piece.color + 'bb'
      ctx.fillRect(r.sx, r.sy, r.sw, r.sh)
      ctx.strokeStyle = r.piece.color
      ctx.lineWidth = Math.max(1, 1.5 * view.scale)
      ctx.strokeRect(r.sx, r.sy, r.sw, r.sh)
      if (r.sw > 28 && r.sh > 16) {
        const fs = Math.min(12, Math.max(8, Math.min(r.sw, r.sh) / 4))
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        const label = r.piece.label || ''
        const dimTxt = `${r.piece.width}×${r.piece.height}`
        if (label && r.sh > 28) {
          ctx.font = `bold ${fs}px system-ui`
          ctx.fillText(label, r.sx + r.sw/2, r.sy + r.sh/2 - fs*0.6)
          ctx.font = `${fs*0.85}px system-ui`; ctx.globalAlpha *= 0.65
          ctx.fillText(dimTxt, r.sx + r.sw/2, r.sy + r.sh/2 + fs*0.7)
        } else {
          ctx.font = `${fs}px system-ui`
          ctx.fillText(label || dimTxt, r.sx + r.sw/2, r.sy + r.sh/2)
        }
      }
      ctx.restore()
    }
  }
  ```

  In `render()`, call `drawTray()` after the board loop (after snap guides, before `ctx.restore()`):
  ```js
  drawTray()
  ```

- [x] **Task 4**: Add ghost tile rendering for tray drags

  Add `drawGhost()` after `drawTray`:
  ```js
  function drawGhost(piece, mx, my) {
    const sw = piece.width  * view.scale
    const sh = piece.height * view.scale
    const sx = mx - sw / 2
    const sy = my - sh / 2
    ctx.save()
    ctx.globalAlpha = 0.7
    ctx.fillStyle = piece.color + 'bb'
    ctx.fillRect(sx, sy, sw, sh)
    ctx.strokeStyle = piece.color
    ctx.lineWidth = 2
    ctx.strokeRect(sx, sy, sw, sh)
    ctx.restore()
  }
  ```

  In `render()`, after `drawTray()`, add:
  ```js
  if (drag.active && drag.mode === 'tray' && drag.trayPiece) {
    drawGhost(drag.trayPiece.piece, drag.ghostX, drag.ghostY)
  }
  ```

- [x] **Task 5**: Extend `drag` reactive state with `mode`, `trayPiece`, `ghostX`, `ghostY`

  Update the `drag` reactive declaration:
  ```js
  const drag = reactive({
    active: false,
    mode: 'placement',   // 'placement' | 'tray'
    placementId: null,
    trayPiece: null,     // { pieceId, piece } when mode === 'tray'
    ghostX: 0, ghostY: 0,
    startMX: 0, startMY: 0,
    startPX: 0, startPY: 0, startBoardId: null
  })
  ```

- [x] **Task 6**: Add tray hit-test to `onMousedown` — start a tray drag when clicking a tray tile

  In `onMousedown`, after the existing placement hit-test block (after the `if (pl) { ... }` block), add:
  ```js
  // Tray hit-test (only if no placement was hit)
  if (!drag.active) {
    const trayRects = getTrayRects()
    const hit = trayRects.find(r => mx >= r.sx && mx <= r.sx + r.sw && my >= r.sy && my <= r.sy + r.sh)
    if (hit) {
      drag.active = true
      drag.mode = 'tray'
      drag.trayPiece = { pieceId: hit.pieceId, piece: hit.piece }
      drag.ghostX = mx; drag.ghostY = my
      e.preventDefault()
    }
  }
  ```

- [x] **Task 7**: Handle tray drag movement in `onMousemove`

  In `onMousemove`, after the existing `if (!drag.active) return` check, add a branch for tray mode before the placement drag logic:
  ```js
  if (drag.mode === 'tray') {
    drag.ghostX = mx; drag.ghostY = my
    render()
    return
  }
  ```

- [x] **Task 8**: Handle tray drag drop and placement-to-tray in `onMouseup`

  In `onMouseup`, replace the existing body with logic that handles both modes:

  **Tray mode drop** (add before existing placement logic):
  ```js
  if (drag.mode === 'tray') {
    const piece = drag.trayPiece?.piece
    if (piece) {
      // Find which board the cursor is over
      const [wx, wy] = screenToWorld(mx, my)
      let targetBoard = null
      for (const board of store.boards) {
        const bx = store.getBoardWorldX(board.id)
        if (wx >= bx && wx <= bx + board.width && wy >= 0 && wy <= board.height) {
          targetBoard = board; break
        }
      }
      if (targetBoard) {
        const bx = store.getBoardWorldX(targetBoard.id)
        const pw = piece.width; const ph = piece.height
        const localX = Math.max(0, Math.min(wx - bx - pw/2, targetBoard.width  - pw))
        const localY = Math.max(0, Math.min(wy       - ph/2, targetBoard.height - ph))
        const newPl = store.addPlacement(targetBoard.id, piece.id, Math.round(localX), Math.round(localY), false)
        const overlap = store.placementOverlapsOthers(newPl)
        const fits    = store.placementFitsOnBoard(newPl, targetBoard)
        if (overlap || !fits) {
          store.removePlacement(newPl.id)
          // Restore qty that removePlacement would have decremented
          piece.qty += 1
          if (overlap) flashConflict(overlap, targetBoard.id)
          showToast('碎片冲突，无法放置')
        }
      }
    }
    snapGuides.x = null; snapGuides.y = null
    drag.active = false; drag.mode = 'placement'; drag.trayPiece = null
    render(); return
  }
  ```

  **Placement mode — drag to tray** (extend the existing placement drop logic):
  After the existing `if (pl) { ... }` block but before `drag.active = false`, add:
  ```js
  // If dropped outside all boards → return to tray
  if (pl) {
    const [wx, wy] = screenToWorld(mx, my)
    const piece = store.pieces.find(p => p.id === pl.pieceId)
    const pw = pl.rotated ? piece.height : piece.width
    const ph = pl.rotated ? piece.width  : piece.height
    const cx = wx - pw / 2  // rough center
    const onAnyBoard = store.boards.some(b => {
      const bx = store.getBoardWorldX(b.id)
      return cx >= bx && cx <= bx + b.width && wy >= 0 && wy <= b.height
    })
    if (!onAnyBoard) {
      // removePlacement will decrement qty — compensate so piece returns to tray
      piece.qty += 1
      store.removePlacement(pl.id)
      snapGuides.x = null; snapGuides.y = null
      drag.active = false; drag.mode = 'placement'
      render(); return
    }
  }
  ```

  **Note**: The `removePlacement` function now decrements `piece.qty`. When returning to tray, increment qty first so the net effect is zero (the placement is removed but the piece count stays the same).

- [x] **Task 9**: Handle tray drag cancel in `onMouseleave`

  In `onMouseleave`, after the existing `if (drag.active)` block, add a branch for tray mode:
  ```js
  if (drag.active && drag.mode === 'tray') {
    drag.active = false; drag.mode = 'placement'; drag.trayPiece = null
    snapGuides.x = null; snapGuides.y = null
    render(); return
  }
  ```

  This should be placed BEFORE the existing `if (pan.active)` check (or early-return after pan check).

- [x] **Task 10**: Update `fitView()` to include tray height when unplaced pieces exist

  In `fitView()`, replace:
  ```js
  const th = store.getTotalWorldHeight()
  ```
  With:
  ```js
  const hasUnplaced = store.pieces.some(p =>
    p.qty > store.placements.filter(pl => pl.pieceId === p.id).length
  )
  const th = store.getTotalWorldHeight() + (hasUnplaced ? TRAY_GAP_MM + 200 : 0)
  ```

  The `+200` is a rough estimate for tray height (max piece height in mm). This ensures the tray is visible after auto-layout.
