## Why

Currently, pieces that auto-layout cannot place are only indicated by a "未排入" text badge in the sidebar and a yellow highlight on the piece row. They are invisible on the canvas — the user can't see which pieces are missing, can't manually drag them onto a board, and can't pull a placed piece off a board to free space for another. This breaks the manual-correction workflow: after auto-layout, the user has no visual way to resolve placement conflicts.

## What Changes

- **Unplaced piece tray**: a horizontal strip rendered on the canvas below the boards, showing one tile per unplaced piece instance. The tray is part of the world-coordinate canvas (scales/pans with the view).
- **Drag from tray → board**: the user can pick up a tile from the tray and drop it on any board. On drop, a placement is created at the drop position (with snap-to-edge support). If the drop conflicts with another piece or doesn't fit, the tile returns to the tray with a flash.
- **Drag from board → tray**: the user can drag an existing placement off a board (into the empty space below the boards). On drop outside all boards, the placement is removed and the piece returns to the tray.
- **Tray auto-updates**: whenever a placement is added or removed (manually or via auto-layout), the tray re-renders with the correct unplaced count derived from `piece.qty - placed count`.

## Capabilities

### New Capabilities

- `unplaced-tray`: Visual tray area on the canvas for unplaced piece instances, with bidirectional drag to/from boards.

### Modified Capabilities

_(none — no existing spec files changed)_

## Impact

- `src/components/CanvasView.vue`: primary change — tray rendering, tray hit testing, drag-from-tray mode, drag-to-tray detection
- `src/stores/layout.js`: minor — `unplacedPieceIds` is kept but the tray derives unplaced count from placement count vs qty (more accurate); no API changes
- No changes to auto-layout algorithm, sidebar, or other components
