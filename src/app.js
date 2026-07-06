// ── Toast ─────────────────────────────────────────────────────────────────────

let toastTimer = null;
function showToast(msg, type = 'success', duration = 2500) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast' + (type === 'warn' ? ' toast-warn' : type === 'error' ? ' toast-error' : '');
  el.style.display = 'flex';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, duration);
}

// ── Validation helpers ────────────────────────────────────────────────────────

function validateDim(val, label) {
  const n = parseInt(val, 10);
  if (!val || isNaN(n) || n < 1 || n > 10000) {
    showToast(`${label}必须为 1–10000 的正整数`);
    return null;
  }
  return n;
}

// ── Board setup ───────────────────────────────────────────────────────────────

document.getElementById('btn-add-board').addEventListener('click', () => {
  const w = validateDim(document.getElementById('board-w').value, '宽度');
  const h = validateDim(document.getElementById('board-h').value, '高度');
  if (!w || !h) return;

  state.addBoard(w, h);
  document.getElementById('board-w').value = '';
  document.getElementById('board-h').value = '';
  renderBoardList();
  fitView();
  render();
});

function renderBoardList() {
  const list = document.getElementById('board-list');
  list.innerHTML = '';
  for (const board of state.boards) {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-info">
        <div class="item-name">${board.width} × ${board.height} mm</div>
        <div class="item-sub">板材 #${board.id}</div>
      </div>
      <button class="btn-del" data-id="${board.id}" title="删除" aria-label="删除板材"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    `;
    list.appendChild(card);
  }
  list.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', () => {
      state.removeBoard(parseInt(btn.dataset.id));
      renderBoardList();
      renderPieceList();
      render();
      updateStats();
    });
  });
}

// ── Piece management ──────────────────────────────────────────────────────────

document.getElementById('btn-add-piece').addEventListener('click', () => {
  const w   = validateDim(document.getElementById('piece-w').value, '宽度');
  const h   = validateDim(document.getElementById('piece-h').value, '高度');
  const qty = parseInt(document.getElementById('piece-qty').value, 10) || 1;
  const lbl = document.getElementById('piece-label').value.trim();
  if (!w || !h) return;

  if (qty < 1 || qty > 9999) { showToast('数量必须为 1–9999'); return; }

  // Warn if piece can't fit any board in any orientation
  const fitsAny = state.boards.some(b =>
    (w <= b.width && h <= b.height) || (h <= b.width && w <= b.height)
  );
  if (state.boards.length > 0 && !fitsAny) {
    showToast('警告：该碎片超出所有大板材，无法排布', 'warn', 3500);
  }

  state.addPiece(w, h, qty, lbl);
  document.getElementById('piece-w').value   = '';
  document.getElementById('piece-h').value   = '';
  document.getElementById('piece-qty').value = '1';
  document.getElementById('piece-label').value = '';
  renderPieceList();
});

function renderPieceList() {
  const list = document.getElementById('piece-list');
  list.innerHTML = '';
  for (const piece of state.pieces) {
    const isUnplaced = state.unplacedPieceIds.has(piece.id);
    const card = document.createElement('div');
    card.className = 'item-card has-color' + (isUnplaced ? ' unplaced' : '');
    card.style.setProperty('--piece-color', piece.color);
    const labelText = piece.label ? `<span title="${piece.label}">${piece.label}</span>` : `碎片 #${piece.id}`;
    card.innerHTML = `
      <div class="item-info">
        <div class="item-name">${labelText}</div>
        <div class="item-sub">${piece.width}×${piece.height}mm${isUnplaced ? ' · 未排入' : ''}</div>
      </div>
      <div class="item-qty-wrap">
        <label>×</label>
        <input class="item-qty-input" type="number" min="1" value="${piece.qty}" data-id="${piece.id}">
      </div>
      <button class="btn-del" data-id="${piece.id}" title="删除" aria-label="删除碎片"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    `;
    list.appendChild(card);
  }

  list.querySelectorAll('.item-qty-input').forEach(inp => {
    inp.addEventListener('change', () => {
      const qty = parseInt(inp.value, 10);
      if (qty >= 1) state.updatePieceQty(parseInt(inp.dataset.id), qty);
    });
  });

  list.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', () => {
      state.removePiece(parseInt(btn.dataset.id));
      renderPieceList();
      render();
      updateStats();
    });
  });
}

// ── Auto layout ───────────────────────────────────────────────────────────────

document.getElementById('kerf-mm').addEventListener('change', e => {
  const v = parseFloat(e.target.value);
  if (!isNaN(v) && v >= 0) state.kerfMm = v;
  else e.target.value = state.kerfMm;
});

document.getElementById('btn-auto-layout').addEventListener('click', () => {
  if (state.pieces.length === 0) { showToast('请先添加碎片'); return; }
  if (state.boards.length === 0) { showToast('请先添加大板材'); return; }

  const unplaced = runAutoLayout();
  render();
  renderPieceList();
  updateStats();

  if (unplaced > 0) {
    showToast(`${unplaced} 个碎片无法排入，请增加大板材或减少碎片`, 'warn', 4000);
  } else {
    showToast('自动排布完成 ✓');
  }
});

// ── Stats ─────────────────────────────────────────────────────────────────────

function updateStats() {
  const stats   = state.getStats();
  const el      = document.getElementById('stats-content');
  const anyPls  = state.placements.length > 0;
  const hasUnpl = state.unplacedPieceIds.size > 0;

  if (!anyPls) {
    el.innerHTML = '<div class="stats-empty">暂无排布数据</div>';
    return;
  }

  let html = '';
  for (const { board, usedArea, totalArea, pct } of stats) {
    const pctFmt = pct.toFixed(1);
    html += `
      <div class="stat-board">
        <div class="stat-board-title">${board.width}×${board.height}mm</div>
        <div class="stat-bar-wrap"><div class="stat-bar" style="width:${pct}%"></div></div>
        <div class="stat-numbers">
          <span class="stat-pct">${pctFmt}%</span>
          <span class="stat-detail">已用 ${(usedArea/1e6).toFixed(3)}m²</span>
        </div>
      </div>
    `;
  }
  if (hasUnpl) {
    html += `<div class="unplaced-warn">有碎片未能排入，请增加板材</div>`;
  }
  el.innerHTML = html;
}

// ── Cut path toggle ───────────────────────────────────────────────────────────

document.getElementById('btn-toggle-cut-path').addEventListener('click', function () {
  if (state.placements.length === 0) { showToast('请先完成碎片排布', 'warn'); return; }
  state.showCutPath = !state.showCutPath;
  document.getElementById('cut-path-label').textContent = state.showCutPath ? '隐藏路径' : '锯切路径';
  this.classList.toggle('btn-active', state.showCutPath);
  render();
});

// ── Export PNG ────────────────────────────────────────────────────────────────

document.getElementById('btn-export-png').addEventListener('click', () => {
  if (state.boards.length === 0) { showToast('画布为空，无法导出'); return; }

  // Create an off-screen canvas
  const padding   = 40;
  const reportH   = 24 * state.boards.length + 20;
  const exportDpr = 2;
  const tw        = state.getTotalWorldWidth();
  const th        = state.getTotalWorldHeight();
  const maxW      = 1400;
  const scale     = Math.min(maxW / tw, 1.5);
  const oc        = document.createElement('canvas');
  oc.width  = (tw * scale + padding * 2) * exportDpr;
  oc.height = (th * scale + padding * 2 + reportH) * exportDpr;
  const oc_ctx = oc.getContext('2d');
  oc_ctx.scale(exportDpr, exportDpr);

  // Background
  oc_ctx.fillStyle = '#1a1a2e';
  oc_ctx.fillRect(0, 0, oc.width / exportDpr, oc.height / exportDpr);

  // Save view and override for export
  const savedView = { ...view };
  view.scale   = scale;
  view.offsetX = padding;
  view.offsetY = padding;

  // Draw boards onto off-screen canvas using the same draw functions
  const realCtx = ctx;
  const exportProxy = {
    _ctx: oc_ctx,
  };

  // We re-use canvas draw by temporarily redirecting ctx — instead, redraw inline
  for (const board of state.boards) {
    const bx = state.getBoardWorldX(board.id);
    const sx = bx * scale + padding;
    const sy = padding;
    const sw = board.width  * scale;
    const sh = board.height * scale;

    oc_ctx.fillStyle = '#c8a97a';
    oc_ctx.fillRect(sx, sy, sw, sh);
    oc_ctx.strokeStyle = '#8a6a3a';
    oc_ctx.lineWidth   = 2;
    oc_ctx.strokeRect(sx, sy, sw, sh);

    oc_ctx.fillStyle    = 'rgba(0,0,0,0.5)';
    oc_ctx.font         = `bold 11px system-ui`;
    oc_ctx.textAlign    = 'left';
    oc_ctx.textBaseline = 'top';
    oc_ctx.fillText(`${board.width}×${board.height}mm`, sx + 4, sy + 3);

    // Placements
    for (const pl of state.placements.filter(p => p.boardId === board.id)) {
      const piece = state.pieces.find(p => p.id === pl.pieceId);
      if (!piece) continue;
      const pw = pl.rotated ? piece.height : piece.width;
      const ph = pl.rotated ? piece.width  : piece.height;
      const px = sx + pl.x * scale;
      const py = sy + pl.y * scale;
      const psw = pw * scale;
      const psh = ph * scale;

      oc_ctx.fillStyle   = piece.color + 'bb';
      oc_ctx.fillRect(px, py, psw, psh);
      oc_ctx.strokeStyle = piece.color;
      oc_ctx.lineWidth   = 1.5;
      oc_ctx.strokeRect(px, py, psw, psh);

      if (psw > 20 && psh > 12) {
        const fs = Math.min(11, Math.max(7, Math.min(psw, psh) / 4));
        oc_ctx.fillStyle    = '#fff';
        oc_ctx.textAlign    = 'center';
        oc_ctx.textBaseline = 'middle';
        oc_ctx.font         = `${fs}px system-ui`;
        oc_ctx.fillText(piece.label || `${pw}×${ph}`, px + psw / 2, py + psh / 2);
      }
    }
  }

  // Restore view
  Object.assign(view, savedView);

  // Utilization report at bottom
  const stats   = state.getStats();
  const reportY = th * scale + padding * 2;
  oc_ctx.fillStyle = '#e0e0e0';
  oc_ctx.font      = '11px system-ui';
  oc_ctx.textAlign = 'left';
  oc_ctx.textBaseline = 'top';
  stats.forEach(({ board, pct }, i) => {
    oc_ctx.fillText(
      `板材 ${i+1}: ${board.width}×${board.height}mm  利用率 ${pct.toFixed(1)}%`,
      padding, reportY + 8 + i * 22
    );
  });

  // Download
  oc.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    const d   = new Date().toISOString().slice(0,10);
    a.href     = url;
    a.download = `layout-${d}.png`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('PNG 已导出');
  }, 'image/png');
});

// ── Save / Load JSON ──────────────────────────────────────────────────────────

document.getElementById('btn-save-json').addEventListener('click', () => {
  const json = state.serialize();
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  const d    = new Date().toISOString().slice(0,10);
  a.href     = url;
  a.download = `layout-${d}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('方案已保存');
});

document.getElementById('btn-load-json').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      state.deserialize(ev.target.result);
      document.getElementById('kerf-mm').value = state.kerfMm;
      renderBoardList();
      renderPieceList();
      fitView();
      render();
      updateStats();
      showToast('方案加载成功 ✓');
    } catch (err) {
      showToast('文件格式不正确，无法加载');
    }
    e.target.value = '';
  };
  reader.readAsText(file);
});

// ── TXT Material Import ───────────────────────────────────────────────────────

function parseTxtLine(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;

  // Normalize separators: × → x, ✕ → x, spaces around x
  const norm = trimmed.replace(/[×X✕]/g, 'x').replace(/\s+x\s+/gi, 'x');

  // Match: <w>x<h> [qty] [label...]
  const m = norm.match(/^(\d+)\s*x\s*(\d+)(?:\s+(\d+))?(?:\s+(.+))?$/i);
  if (!m) return { error: `无法解析：${line}` };

  const w   = parseInt(m[1], 10);
  const h   = parseInt(m[2], 10);
  const qty = m[3] ? parseInt(m[3], 10) : 1;
  const lbl = m[4] ? m[4].trim() : '';

  if (w < 1 || w > 10000 || h < 1 || h > 10000) return { error: `尺寸超出范围：${line}` };
  if (qty < 1 || qty > 9999) return { error: `数量超出范围：${line}` };

  return { w, h, qty, lbl };
}

function updateImportPreview() {
  const text    = document.getElementById('import-textarea').value;
  const preview = document.getElementById('import-preview');
  const lines   = text.split('\n');
  const results = lines.map(parseTxtLine).filter(Boolean);
  const valid   = results.filter(r => !r.error);
  const errors  = results.filter(r =>  r.error);

  let html = '';
  if (valid.length > 0)  html += `<span class="preview-count">✓ ${valid.length} 条有效物料</span>`;
  if (errors.length > 0) html += (html ? '　' : '') + `<span class="preview-error">✕ ${errors.length} 行解析失败</span>`;
  if (!html) html = '<span style="color:var(--color-text-muted)">输入物料清单后预览</span>';
  preview.innerHTML = html;
  return valid;
}

document.getElementById('btn-import-txt').addEventListener('click', () => {
  document.getElementById('import-textarea').value = '';
  document.getElementById('import-preview').innerHTML = '';
  document.getElementById('import-modal').style.display = 'flex';
  setTimeout(() => document.getElementById('import-textarea').focus(), 60);
});

document.getElementById('import-textarea').addEventListener('input', updateImportPreview);

function closeImportModal() {
  document.getElementById('import-modal').style.display = 'none';
}
document.getElementById('modal-close').addEventListener('click',  closeImportModal);
document.getElementById('modal-cancel').addEventListener('click', closeImportModal);
document.getElementById('import-modal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeImportModal();
});

document.getElementById('modal-import').addEventListener('click', () => {
  const valid = updateImportPreview();
  if (valid.length === 0) { showToast('没有可导入的物料', 'warn'); return; }

  let added = 0;
  for (const item of valid) {
    const fitsAny = state.boards.some(b =>
      (item.w <= b.width && item.h <= b.height) || (item.h <= b.width && item.w <= b.height)
    );
    if (state.boards.length > 0 && !fitsAny) continue; // skip impossible pieces silently
    state.addPiece(item.w, item.h, item.qty, item.lbl);
    added++;
  }

  renderPieceList();
  closeImportModal();
  showToast(`已导入 ${added} 种物料 (共 ${valid.reduce((s,i) => s + i.qty, 0)} 件)`);
});

// Esc key closes modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('import-modal').style.display !== 'none') {
    closeImportModal();
  }
});

// Allow Enter key in form inputs to trigger add buttons
document.getElementById('board-h').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-add-board').click();
});
document.getElementById('piece-label').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-add-piece').click();
});

// ── Init ──────────────────────────────────────────────────────────────────────

// Add a sample layout to help users understand the tool
(function initDemo() {
  state.addBoard(2440, 1220);
  renderBoardList();
  fitView();
  render();
})();
