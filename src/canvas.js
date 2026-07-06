const canvas = document.getElementById('main-canvas');
const ctx = canvas.getContext('2d');

const view = { scale: 0.25, offsetX: 40, offsetY: 40 };
const drag = {
  active: false,
  placementId: null,
  startMX: 0, startMY: 0,
  startPX: 0, startPY: 0,
};

// Tracks live snap state for guide-line rendering during drag
const snapGuides = { x: null, y: null }; // world-space positions of active snap lines
const pan = { active: false, lastX: 0, lastY: 0 };
let spaceDown = false;
let dpr = 1;

// ── Coordinate helpers ────────────────────────────────────────────────────────

function worldToScreen(wx, wy) {
  return [wx * view.scale + view.offsetX, wy * view.scale + view.offsetY];
}
function screenToWorld(sx, sy) {
  return [(sx - view.offsetX) / view.scale, (sy - view.offsetY) / view.scale];
}

// ── Canvas sizing ─────────────────────────────────────────────────────────────

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  canvas.width  = rect.width  * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width  = rect.width  + 'px';
  canvas.style.height = rect.height + 'px';
  render();
}

function fitView() {
  if (state.boards.length === 0) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  const tw = state.getTotalWorldWidth();
  const th = state.getTotalWorldHeight();
  const margin = 60;
  const s = Math.min(
    (rect.width  - margin * 2) / tw,
    (rect.height - margin * 2) / th,
    2
  );
  view.scale = Math.max(0.05, s);
  view.offsetX = (rect.width  - tw * view.scale) / 2;
  view.offsetY = (rect.height - th * view.scale) / 2;
}

// ── Render ────────────────────────────────────────────────────────────────────

function render() {
  const cw = canvas.width  / dpr;
  const ch = canvas.height / dpr;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cw, ch);

  if (state.boards.length === 0) {
    ctx.fillStyle = '#3a3a5a';
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('请在左侧添加大板材', cw / 2, ch / 2);
    ctx.restore();
    return;
  }

  // Draw grid dots in background
  drawGridDots(cw, ch);

  for (const board of state.boards) {
    drawBoard(board);
  }

  if (state.showCutPath) {
    for (const board of state.boards) {
      drawCutPaths(board);
    }
  }

  // Draw snap guide lines while dragging
  if (drag.active) {
    const pl = state.placements.find(p => p.id === drag.placementId);
    if (pl) {
      const board = state.boards.find(b => b.id === pl.boardId);
      if (board) {
        const bx = state.getBoardWorldX(board.id);
        const [bsx, bsy] = worldToScreen(bx, 0);
        const bsw = board.width  * view.scale;
        const bsh = board.height * view.scale;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.75;

        if (snapGuides.x !== null) {
          const [gx] = worldToScreen(bx + snapGuides.x, 0);
          ctx.strokeStyle = '#22d3ee';
          ctx.beginPath();
          ctx.moveTo(gx, bsy);
          ctx.lineTo(gx, bsy + bsh);
          ctx.stroke();
        }
        if (snapGuides.y !== null) {
          const [, gy] = worldToScreen(0, snapGuides.y);
          ctx.strokeStyle = '#22d3ee';
          ctx.beginPath();
          ctx.moveTo(bsx, gy);
          ctx.lineTo(bsx + bsw, gy);
          ctx.stroke();
        }

        ctx.restore();
      }
    }
  }

  ctx.restore();
}

function drawGridDots(cw, ch) {
  const step = Math.max(20, 100 * view.scale);
  ctx.fillStyle = '#1e2a3a';
  for (let x = (view.offsetX % step + step) % step; x < cw; x += step) {
    for (let y = (view.offsetY % step + step) % step; y < ch; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBoard(board) {
  const bx = state.getBoardWorldX(board.id);
  const [sx, sy] = worldToScreen(bx, 0);
  const sw = board.width  * view.scale;
  const sh = board.height * view.scale;

  // Shadow
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur  = 12;
  ctx.fillStyle   = '#c8a97a';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.shadowBlur  = 0;

  // Wood grain effect (subtle horizontal lines)
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth   = 1;
  const grainStep = Math.max(4, 12 * view.scale);
  for (let gy = sy; gy < sy + sh; gy += grainStep) {
    ctx.beginPath();
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx + sw, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Board border
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth   = 2;
  ctx.strokeRect(sx, sy, sw, sh);

  // Board dimension label (top-left corner)
  const fontSize = Math.min(13, Math.max(9, sw / 15));
  ctx.fillStyle    = 'rgba(0,0,0,0.5)';
  ctx.font         = `bold ${fontSize}px system-ui`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`${board.width}×${board.height}mm`, sx + 5, sy + 4);

  // Draw placements on this board
  const pls = state.placements.filter(p => p.boardId === board.id);
  for (const pl of pls) {
    drawPlacement(pl, bx);
  }
}

function drawPlacement(pl, boardWorldX) {
  const piece = state.pieces.find(p => p.id === pl.pieceId);
  if (!piece) return;
  const pw = pl.rotated ? piece.height : piece.width;
  const ph = pl.rotated ? piece.width  : piece.height;
  const [sx, sy] = worldToScreen(boardWorldX + pl.x, pl.y);
  const sw = pw * view.scale;
  const sh = ph * view.scale;

  ctx.fillStyle = piece.color + 'bb';
  ctx.fillRect(sx, sy, sw, sh);

  ctx.strokeStyle = piece.color;
  ctx.lineWidth   = Math.max(1, 1.5 * view.scale);
  ctx.strokeRect(sx, sy, sw, sh);

  if (sw > 28 && sh > 16) {
    const fs = Math.min(12, Math.max(8, Math.min(sw, sh) / 4));
    ctx.fillStyle    = '#fff';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';

    const label = piece.label || '';
    const dimTxt = `${pw}×${ph}`;

    if (label && sh > 28) {
      ctx.font = `bold ${fs}px system-ui`;
      ctx.fillText(label, sx + sw / 2, sy + sh / 2 - fs * 0.6);
      ctx.font = `${fs * 0.85}px system-ui`;
      ctx.globalAlpha = 0.65;
      ctx.fillText(dimTxt, sx + sw / 2, sy + sh / 2 + fs * 0.7);
      ctx.globalAlpha = 1;
    } else {
      ctx.font = `${fs}px system-ui`;
      ctx.fillText(label || dimTxt, sx + sw / 2, sy + sh / 2);
    }
  }
}

function drawCutPaths(board) {
  const lines = generateCutLines(board);
  if (lines.length === 0) return;
  const bx = state.getBoardWorldX(board.id);
  const [bsx, bsy] = worldToScreen(bx, 0);
  const bsw = board.width  * view.scale;
  const bsh = board.height * view.scale;

  lines.forEach((line, idx) => {
    const num = idx + 1;
    const isThrough = line.isThrough;

    ctx.save();
    ctx.strokeStyle = isThrough ? '#f59e0b' : '#fb923c';
    ctx.lineWidth   = isThrough ? 2 : 1.5;
    ctx.setLineDash(isThrough ? [8, 4] : [4, 4]);
    ctx.globalAlpha = 0.85;

    let lx1, ly1, lx2, ly2, labelX, labelY;

    if (line.type === 'v') {
      const [lx] = worldToScreen(bx + line.pos, 0);
      lx1 = lx; ly1 = bsy;
      lx2 = lx; ly2 = bsy + bsh;
      labelX = lx + 4; labelY = bsy + 10;
    } else {
      const [, ly] = worldToScreen(0, line.pos);
      lx1 = bsx; ly1 = ly;
      lx2 = bsx + bsw; ly2 = ly;
      labelX = bsx + 4; labelY = ly - 6;
    }

    ctx.beginPath();
    ctx.moveTo(lx1, ly1);
    ctx.lineTo(lx2, ly2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Numbered circle
    const r = 9;
    ctx.globalAlpha = 1;
    ctx.fillStyle   = isThrough ? '#f59e0b' : '#fb923c';
    ctx.beginPath();
    ctx.arc(labelX + r, labelY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle    = '#000';
    ctx.font         = 'bold 9px system-ui';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, labelX + r, labelY);

    ctx.restore();
  });
}

// ── Hit testing ───────────────────────────────────────────────────────────────

function getPlacementAt(mx, my) {
  const [wx, wy] = screenToWorld(mx, my);
  // Test in reverse z-order (last drawn = top)
  for (let i = state.placements.length - 1; i >= 0; i--) {
    const pl = state.placements[i];
    const board = state.boards.find(b => b.id === pl.boardId);
    if (!board) continue;
    const bx = state.getBoardWorldX(board.id);
    const r  = state.getPlacementRect(pl);
    if (!r) continue;
    if (wx >= bx + r.x && wx <= bx + r.x + r.w &&
        wy >= r.y       && wy <= r.y + r.h) {
      return pl;
    }
  }
  return null;
}

function getBoardAt(mx, my) {
  const [wx, wy] = screenToWorld(mx, my);
  for (const board of state.boards) {
    const bx = state.getBoardWorldX(board.id);
    if (wx >= bx && wx <= bx + board.width &&
        wy >= 0  && wy <= board.height) {
      return board;
    }
  }
  return null;
}

// ── Snap-to-edge alignment ────────────────────────────────────────────────────

const SNAP_PX = 10; // screen-pixel threshold to trigger snap

function computeSnap(pl, rawX, rawY) {
  const board = state.boards.find(b => b.id === pl.boardId);
  if (!board) return { x: rawX, y: rawY };

  const piece = state.pieces.find(p => p.id === pl.pieceId);
  if (!piece) return { x: rawX, y: rawY };

  const pw = pl.rotated ? piece.height : piece.width;
  const ph = pl.rotated ? piece.width  : piece.height;
  const kerf = state.kerfMm || 0;
  const threshold = SNAP_PX / view.scale;

  // Candidate X positions (for piece left edge = pl.x)
  const xCands = [
    0,                    // board left edge
    board.width - pw,     // board right edge
  ];
  // Candidate Y positions (for piece top edge = pl.y)
  const yCands = [
    0,                    // board top edge
    board.height - ph,    // board bottom edge
  ];

  for (const other of state.placements) {
    if (other.id === pl.id || other.boardId !== pl.boardId) continue;
    const or = state.getPlacementRect(other);
    if (!or) continue;

    // Align left edges / right edges
    xCands.push(or.x, or.x + or.w - pw);
    // Pack right of other (with kerf gap)
    xCands.push(or.x + or.w + kerf);
    // Pack left of other (piece right edge aligns to other left - kerf)
    xCands.push(or.x - pw - kerf);

    yCands.push(or.y, or.y + or.h - ph);
    yCands.push(or.y + or.h + kerf);
    yCands.push(or.y - ph - kerf);
  }

  let snapX = rawX, bestDX = threshold;
  for (const cx of xCands) {
    const d = Math.abs(rawX - cx);
    if (d < bestDX) { bestDX = d; snapX = cx; }
  }

  let snapY = rawY, bestDY = threshold;
  for (const cy of yCands) {
    const d = Math.abs(rawY - cy);
    if (d < bestDY) { bestDY = d; snapY = cy; }
  }

  // Clamp to board bounds
  snapX = Math.max(0, Math.min(snapX, board.width  - pw));
  snapY = Math.max(0, Math.min(snapY, board.height - ph));

  return { x: snapX, y: snapY, snappedX: snapX !== rawX, snappedY: snapY !== rawY };
}

// ── Mouse events ──────────────────────────────────────────────────────────────

function getCanvasXY(e) {
  const rect = canvas.getBoundingClientRect();
  return [e.clientX - rect.left, e.clientY - rect.top];
}

canvas.addEventListener('mousedown', e => {
  hideContextMenu();
  if (e.button === 2) return; // right-click handled by contextmenu

  const [mx, my] = getCanvasXY(e);

  if (spaceDown) {
    pan.active = true;
    pan.lastX  = mx;
    pan.lastY  = my;
    canvas.classList.add('panning');
    return;
  }

  const pl = getPlacementAt(mx, my);
  if (pl) {
    drag.active      = true;
    drag.placementId = pl.id;
    drag.startMX     = mx;
    drag.startMY     = my;
    drag.startPX     = pl.x;
    drag.startPY     = pl.y;
    canvas.classList.add('dragging');
    e.preventDefault();
  }
});

canvas.addEventListener('mousemove', e => {
  const [mx, my] = getCanvasXY(e);

  if (pan.active) {
    view.offsetX += mx - pan.lastX;
    view.offsetY += my - pan.lastY;
    pan.lastX = mx;
    pan.lastY = my;
    render();
    return;
  }

  if (!drag.active) return;

  const pl = state.placements.find(p => p.id === drag.placementId);
  if (!pl) return;
  const board  = state.boards.find(b => b.id === pl.boardId);
  if (!board) return;

  const dx = (mx - drag.startMX) / view.scale;
  const dy = (my - drag.startMY) / view.scale;
  const r  = state.getPlacementRect(pl);
  if (!r) return;

  const rawX = drag.startPX + dx;
  const rawY = drag.startPY + dy;

  const snapped = computeSnap(pl, rawX, rawY);
  pl.x = snapped.x;
  pl.y = snapped.y;

  snapGuides.x = snapped.snappedX ? snapped.x : null;
  snapGuides.y = snapped.snappedY ? snapped.y : null;

  render();
});

canvas.addEventListener('mouseup', e => {
  if (pan.active) {
    pan.active = false;
    canvas.classList.remove('panning');
    return;
  }
  if (!drag.active) return;

  const pl = state.placements.find(p => p.id === drag.placementId);
  if (pl) {
    // Snap to integer mm
    pl.x = Math.round(pl.x);
    pl.y = Math.round(pl.y);

    const overlap = state.placementOverlapsOthers(pl);
    if (overlap) {
      // Rollback
      pl.x = drag.startPX;
      pl.y = drag.startPY;
      flashConflict(overlap, pl.boardId);
      showToast('碎片冲突，已回到原位');
    }
  }

  snapGuides.x = null;
  snapGuides.y = null;
  drag.active = false;
  canvas.classList.remove('dragging');
  render();
  updateStats();
});

canvas.addEventListener('mouseleave', () => {
  if (pan.active) { pan.active = false; canvas.classList.remove('panning'); }
  if (drag.active) {
    const pl = state.placements.find(p => p.id === drag.placementId);
    if (pl) { pl.x = drag.startPX; pl.y = drag.startPY; }
    drag.active = false;
    canvas.classList.remove('dragging');
    render();
  }
});

// ── Zoom ──────────────────────────────────────────────────────────────────────

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const [mx, my] = getCanvasXY(e);
  const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
  const newScale = Math.min(5, Math.max(0.2, view.scale * factor));
  view.offsetX = mx - (mx - view.offsetX) * (newScale / view.scale);
  view.offsetY = my - (my - view.offsetY) * (newScale / view.scale);
  view.scale   = newScale;
  render();
}, { passive: false });

// ── Pan via space ─────────────────────────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.target.matches('input,textarea')) {
    e.preventDefault();
    spaceDown = true;
    canvas.classList.add('space-mode');
  }
});
document.addEventListener('keyup', e => {
  if (e.code === 'Space') {
    spaceDown = false;
    pan.active = false;
    canvas.classList.remove('space-mode', 'panning');
  }
});

// ── Right-click context menu ──────────────────────────────────────────────────

const contextMenu = document.getElementById('context-menu');
let contextTarget = null;

canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  const [mx, my] = getCanvasXY(e);
  const pl = getPlacementAt(mx, my);
  if (!pl) { hideContextMenu(); return; }
  contextTarget = pl;
  contextMenu.style.display = 'block';
  contextMenu.style.left    = e.clientX + 'px';
  contextMenu.style.top     = e.clientY + 'px';
});

document.getElementById('cm-rotate').addEventListener('click', () => {
  const pl = contextTarget;
  hideContextMenu();
  if (!pl) return;
  const board = state.boards.find(b => b.id === pl.boardId);
  const piece = state.pieces.find(p => p.id === pl.pieceId);
  if (!board || !piece) return;

  const origRotated = pl.rotated;
  pl.rotated = !pl.rotated;

  if (!state.placementFitsOnBoard(pl, board)) {
    pl.rotated = origRotated;
    showToast('旋转后超出边界，请先调整位置', 'warn');
    return;
  }
  if (state.placementOverlapsOthers(pl)) {
    pl.rotated = origRotated;
    showToast('旋转后与其他碎片重叠', 'warn');
    return;
  }
  render();
  updateStats();
});

document.getElementById('cm-remove').addEventListener('click', () => {
  const pl = contextTarget;
  hideContextMenu();
  if (!pl) return;
  state.removePlacement(pl.id);
  render();
  updateStats();
});

document.addEventListener('click', e => {
  if (!contextMenu.contains(e.target)) hideContextMenu();
});

function hideContextMenu() {
  contextMenu.style.display = 'none';
  contextTarget = null;
}

// ── Conflict flash ────────────────────────────────────────────────────────────

function flashConflict(worldRect, boardId) {
  const bx = state.getBoardWorldX(boardId);
  const [sx, sy] = worldToScreen(bx + worldRect.x, worldRect.y);
  const sw = worldRect.w * view.scale;
  const sh = worldRect.h * view.scale;

  const div = document.createElement('div');
  div.className = 'conflict-flash';
  div.style.left   = sx + 'px';
  div.style.top    = sy + 'px';
  div.style.width  = sw + 'px';
  div.style.height = sh + 'px';
  canvas.parentElement.appendChild(div);
  setTimeout(() => div.remove(), 500);
}

// ── Resize observer ───────────────────────────────────────────────────────────

new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
