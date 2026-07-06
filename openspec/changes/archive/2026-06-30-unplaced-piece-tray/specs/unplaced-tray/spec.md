## ADDED Requirements

### Requirement: Tray renders unplaced piece instances on canvas
The canvas SHALL render a horizontal tray below all boards showing one tile per unplaced piece instance. The unplaced count per piece SHALL be computed as `piece.qty − placedCount`, where `placedCount` is the number of active placements for that piece. The tray SHALL be hidden when all pieces are fully placed.

#### Scenario: Tray shows correct tile count after auto-layout
- **WHEN** auto-layout places 15 of 18 total piece instances
- **THEN** the tray SHALL display 3 tiles, one for each unplaced instance

#### Scenario: Tray updates when a placement is added manually
- **WHEN** the user drags a tray tile onto a board and it is successfully placed
- **THEN** that tile SHALL disappear from the tray immediately

#### Scenario: Tray is hidden when no pieces are unplaced
- **WHEN** all piece instances are placed on boards
- **THEN** no tray background or tiles SHALL be rendered on the canvas

---

### Requirement: Drag tray tile onto board creates placement
The user SHALL be able to drag a tile from the tray onto any board. On release over a valid board position, a placement SHALL be created at the snapped position (using existing snap-to-edge logic). On release over an invalid position (overlap or out of board bounds), the placement SHALL NOT be created and the tile SHALL return to the tray.

#### Scenario: Successful drop on board
- **WHEN** user drags a tray tile and releases it over a board at a valid, non-overlapping position
- **THEN** a new placement SHALL be created for that piece at the snapped position on that board

#### Scenario: Drop rejected due to overlap
- **WHEN** user drags a tray tile and releases it over a position that overlaps an existing placement
- **THEN** no placement SHALL be created, a conflict flash SHALL be shown, and the tile SHALL remain in the tray

#### Scenario: Drop rejected due to out-of-bounds
- **WHEN** user drags a tray tile and releases it outside all board boundaries
- **THEN** no placement SHALL be created and the tile SHALL remain in the tray

#### Scenario: Ghost tile follows cursor during tray drag
- **WHEN** user is dragging a tray tile
- **THEN** a semi-transparent ghost tile SHALL follow the cursor position on the canvas

---

### Requirement: Drag placed piece off all boards returns it to tray
The user SHALL be able to drag an existing placement off all boards. When the piece is released outside all board boundaries, the placement SHALL be removed and the piece instance SHALL reappear in the tray.

#### Scenario: Piece dropped outside boards → returns to tray
- **WHEN** user drags a placed piece and releases it in an area not overlapping any board
- **THEN** the placement SHALL be removed and the piece's tray tile count SHALL increase by 1

#### Scenario: Piece dropped on another board → placement moves to that board
- **WHEN** user drags a placed piece and releases it over a different board at a valid position
- **THEN** the placement SHALL move to the new board (existing cross-board drag behavior, unchanged)

---

### Requirement: `fitView` includes tray height
The `fitView` function SHALL account for the tray when calculating the fit scale, so the entire canvas including tray tiles is visible after auto-layout.

#### Scenario: fitView after auto-layout with unplaced pieces
- **WHEN** auto-layout completes and there are unplaced pieces in the tray
- **THEN** `fitView` SHALL set scale/offset so both the boards and the full tray area are visible within the container
