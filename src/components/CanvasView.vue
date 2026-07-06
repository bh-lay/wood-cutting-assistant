<template>
  <div ref="containerEl" class="fixed inset-0 overflow-hidden bg-[#0f1117]">
    <div class="absolute text-xs select-none pointer-events-none z-10" style="bottom:20px;left:430px;color:rgba(255,255,255,0.6)">
      {{ isMobile ? '双指缩放 · 双指平移 · 拖拽移动碎片 · 长按旋转' : '滚轮缩放 · 空格+拖拽平移 · 拖拽移动碎片 · 右键旋转' }}
    </div>

    <canvas ref="canvasEl" class="absolute inset-0 block"
      :class="{ 'cursor-grab': spaceDown && !pan.active, 'cursor-grabbing': pan.active || drag.active }"
      style="touch-action:none;"
    ></canvas>

    <!-- Conflict flash overlays -->
    <div v-for="f in flashList" :key="f.id" class="conflict-flash"
      :style="{ left: f.x+'px', top: f.y+'px', width: f.w+'px', height: f.h+'px' }">
    </div>

    <!-- Context menu -->
    <div v-show="ctxMenu.visible" ref="ctxMenuEl"
      class="fixed z-50 min-w-[140px] rounded-lg overflow-hidden py-1 text-sm"
      style="background: rgba(22,27,34,0.92); border: 1px solid rgba(255,255,255,0.1); backdrop-filter: blur(14px) saturate(160%); box-shadow: 0 8px 32px rgba(0,0,0,0.5);"
      :style="{ left: ctxMenu.x + 'px', top: ctxMenu.y + 'px' }">
      <button @click="ctxRotate"
        class="flex items-center gap-2.5 w-full px-3 py-2 text-left text-slate-200 hover:bg-orange-500 hover:text-white transition-colors cursor-pointer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        旋转 90°
      </button>
      <button @click="ctxRemove"
        class="flex items-center gap-2.5 w-full px-3 py-2 text-left text-slate-200 hover:bg-red-500 hover:text-white transition-colors cursor-pointer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
        删除
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, inject, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useLayoutStore } from '../stores/layout.js'
import { useCutPath } from '../composables/useCutPath.js'
import { useToast } from '../composables/useToast.js'

const store = useLayoutStore()
const { generateCutLines } = useCutPath()
const { showToast } = useToast()
const isMobile = inject('isMobile', ref(false))

let noisePattern = null

function buildNoisePattern() {
  const size = 256
  const oc = document.createElement('canvas')
  oc.width = oc.height = size
  const octx = oc.getContext('2d')
  const img = octx.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    if (Math.random() < 0.08) {
      img.data[i]     = 255
      img.data[i + 1] = 255
      img.data[i + 2] = 255
      img.data[i + 3] = 28
    }
  }
  octx.putImageData(img, 0, 0)
  return oc
}

const containerEl = ref(null)
const canvasEl    = ref(null)
let ctx = null
let dpr = 1

const TRAY_GAP_MM   = 200
const TRAY_TILE_PAD = 20
const TRAY_PAD_LEFT = 20
const TRAY_MIN_PX   = 60

const view = reactive({ scale: 0.25, offsetX: 40, offsetY: 40 })
const drag  = reactive({
  active: false,
  mode: 'placement',  // 'placement' | 'tray'
  placementId: null,
  trayPiece: null,    // { pieceId, piece } when mode === 'tray'
  ghostX: 0, ghostY: 0,
  startMX: 0, startMY: 0,
  startPX: 0, startPY: 0, startBoardId: null,
})
const pan   = reactive({ active: false, lastX: 0, lastY: 0 })
const snapGuides = reactive({ x: null, y: null })
const spaceDown  = ref(false)
const activePointers = new Map()  // pointerId → {x, y}
const pinch = reactive({ active: false, dist: 0, midX: 0, midY: 0 })
const flashList  = reactive([])
let flashCounter = 0

const ctxMenu = reactive({ visible: false, x: 0, y: 0 })
let ctxTarget = null

// ── Coordinate helpers ────────────────────────────────────────────────────────
function brightenColor(hex, deltaL, deltaS = 0) {
  const r = parseInt(hex.slice(1,3),16)/255
  const g = parseInt(hex.slice(3,5),16)/255
  const b = parseInt(hex.slice(5,7),16)/255
  const max = Math.max(r,g,b), min = Math.min(r,g,b)
  let h = 0, s = 0, l = (max+min)/2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d/(2-max-min) : d/(max+min)
    if (max === r) h = ((g-b)/d + (g<b?6:0))/6
    else if (max === g) h = ((b-r)/d + 2)/6
    else h = ((r-g)/d + 4)/6
  }
  l = Math.min(1, Math.max(0, l + deltaL/100))
  s = Math.min(1, Math.max(0, s + deltaS/100))
  if (s === 0) { const v=Math.round(l*255).toString(16).padStart(2,'0'); return `#${v}${v}${v}` }
  const q = l < 0.5 ? l*(1+s) : l+s-l*s, p = 2*l-q
  const hue = (t) => { if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<0.5)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p }
  return '#'+[h+1/3,h,h-1/3].map(t=>Math.round(hue(t)*255).toString(16).padStart(2,'0')).join('')
}

function worldToScreen(wx, wy) {
  return [wx * view.scale + view.offsetX, wy * view.scale + view.offsetY]
}
function screenToWorld(sx, sy) {
  return [(sx - view.offsetX) / view.scale, (sy - view.offsetY) / view.scale]
}

// ── Tray helpers ──────────────────────────────────────────────────────────────
function getUnplacedInstances() {
  const result = []
  for (const piece of store.pieces) {
    const placed = store.placements.filter(p => p.pieceId === piece.id).length
    const n = Math.max(0, piece.qty - placed)
    for (let i = 0; i < n; i++) result.push({ pieceId: piece.id, piece })
  }
  return result
}

function getTrayRects() {
  const instances = getUnplacedInstances()
  if (instances.length === 0) return []
  const trayWorldY = store.getTotalWorldHeight() + TRAY_GAP_MM
  let curX = TRAY_PAD_LEFT
  return instances.map(inst => {
    const { piece } = inst
    const [sx, sy] = worldToScreen(curX, trayWorldY)
    const sw = Math.max(TRAY_MIN_PX, piece.width  * view.scale)
    const sh = Math.max(TRAY_MIN_PX, piece.height * view.scale)
    const rect = { ...inst, sx, sy, sw, sh, worldX: curX, worldY: trayWorldY }
    curX += Math.max(TRAY_MIN_PX / view.scale, piece.width) + TRAY_TILE_PAD
    return rect
  })
}

// ── Canvas sizing ─────────────────────────────────────────────────────────────
function resizeCanvas() {
  if (!canvasEl.value) return
  const rect = containerEl.value.getBoundingClientRect()
  dpr = window.devicePixelRatio || 1
  canvasEl.value.width  = rect.width  * dpr
  canvasEl.value.height = rect.height * dpr
  canvasEl.value.style.width  = rect.width  + 'px'
  canvasEl.value.style.height = rect.height + 'px'
  render()
}

const FIT_PAD = { top: 120, right: 60, bottom: 60, left: 320 }

function fitView() {
  if (store.boards.length === 0) return
  const rect    = containerEl.value.getBoundingClientRect()
  const tw      = store.getTotalWorldWidth()
  const th      = store.getTotalWorldHeight() + TRAY_GAP_MM + 200
  const usableW = rect.width  - FIT_PAD.left - FIT_PAD.right
  const usableH = rect.height - FIT_PAD.top  - FIT_PAD.bottom
  const s       = Math.min(usableW / tw, usableH / th, 2)
  view.scale    = Math.max(0.05, s)
  view.offsetX  = FIT_PAD.left + (usableW - tw * view.scale) / 2
  view.offsetY  = FIT_PAD.top  + (usableH - th * view.scale) / 2
  render()
}

// ── Render ────────────────────────────────────────────────────────────────────
function render() {
  if (!ctx) return
  const cw = canvasEl.value.width  / dpr
  const ch = canvasEl.value.height / dpr
  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, cw, ch)

  // Noise/grain texture
  if (noisePattern) {
    ctx.fillStyle = noisePattern
    ctx.fillRect(0, 0, cw, ch)
  }

  if (store.boards.length === 0) {
    ctx.fillStyle = '#ffffff80'
    ctx.font = '22px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('请在左侧添加大板材', cw / 2, ch / 2)
    ctx.restore()
    return
  }

  for (const board of store.boards) drawBoard(board)

  if (store.showCutPath) {
    for (const board of store.boards) drawCutPaths(board)
  }

  drawTray()
  if (drag.active && drag.mode === 'tray' && drag.trayPiece) {
    drawGhost(drag.trayPiece.piece, drag.ghostX, drag.ghostY)
  }

  // Snap guide lines
  if (drag.active) {
    const pl = store.placements.find(p => p.id === drag.placementId)
    if (pl) {
      const board = store.boards.find(b => b.id === pl.boardId)
      if (board) {
        const bx = store.getBoardWorldX(board.id)
        const [bsx, bsy] = worldToScreen(bx, 0)
        const bsw = board.width  * view.scale
        const bsh = board.height * view.scale
        ctx.save()
        ctx.setLineDash([4, 4])
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.75
        if (snapGuides.x !== null) {
          const [gx] = worldToScreen(bx + snapGuides.x, 0)
          ctx.strokeStyle = '#22d3ee'
          ctx.beginPath(); ctx.moveTo(gx, bsy); ctx.lineTo(gx, bsy + bsh); ctx.stroke()
        }
        if (snapGuides.y !== null) {
          const [, gy] = worldToScreen(0, snapGuides.y)
          ctx.strokeStyle = '#22d3ee'
          ctx.beginPath(); ctx.moveTo(bsx, gy); ctx.lineTo(bsx + bsw, gy); ctx.stroke()
        }
        ctx.restore()
      }
    }
  }

  ctx.restore()
}


function drawBoard(board) {
  const bx = store.getBoardWorldX(board.id)
  const [sx, sy] = worldToScreen(bx, 0)
  const sw = board.width  * view.scale
  const sh = board.height * view.scale

  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(sx, sy, sw, sh)

  const fontSize = Math.min(13, Math.max(9, sw / 15))
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = `bold ${fontSize}px system-ui`
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'
  ctx.fillText(`${board.width}×${board.height}mm`, sx, sy - 4)

  for (const pl of store.placements.filter(p => p.boardId === board.id)) {
    drawPlacement(pl, bx)
  }
}

function drawPlacement(pl, boardWorldX) {
  const piece = store.pieces.find(p => p.id === pl.pieceId)
  if (!piece) return
  const pw = pl.rotated ? piece.height : piece.width
  const ph = pl.rotated ? piece.width  : piece.height
  const [sx, sy] = worldToScreen(boardWorldX + pl.x, pl.y)
  const sw = pw * view.scale
  const sh = ph * view.scale

  ctx.fillStyle = brightenColor(piece.color, -12, -10); ctx.fillRect(sx, sy, sw, sh)

  if (sw > 28 && sh > 16) {
    const fs = Math.min(12, Math.max(8, Math.min(sw, sh) / 4))
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const label = piece.label || ''
    const dimTxt = `${pw}×${ph}`
    if (label && sh > 28) {
      ctx.font = `bold ${fs}px system-ui`
      ctx.fillText(label, sx + sw/2, sy + sh/2 - fs*0.6)
      ctx.font = `${fs*0.85}px system-ui`; ctx.globalAlpha = 0.65
      ctx.fillText(dimTxt, sx + sw/2, sy + sh/2 + fs*0.7); ctx.globalAlpha = 1
    } else {
      ctx.font = `${fs}px system-ui`
      ctx.fillText(label || dimTxt, sx + sw/2, sy + sh/2)
    }
  }
}

function drawCutPaths(board) {
  const lines = generateCutLines(board)
  if (lines.length === 0) return
  const bx = store.getBoardWorldX(board.id)
  const [bsx, bsy] = worldToScreen(bx, 0)
  const bsw = board.width  * view.scale
  const bsh = board.height * view.scale

  // Three color bands: 1-5 = teal, 6-10 = orange, 11+ = purple
  const bandColor = num => num <= 5 ? '#22d3ee' : num <= 10 ? '#f97316' : '#a78bfa'
  const r = 9
  // Track placed label circles to avoid overlap
  const placed = []
  function findSlot(cx, cy, axis) {
    // Try slots along the perpendicular axis until no overlap
    const step = r * 2 + 3
    let offset = 0
    for (let attempt = 0; attempt < 8; attempt++) {
      const tx = axis === 'v' ? cx : cx + offset
      const ty = axis === 'v' ? cy + offset : cy
      const ok = placed.every(p => Math.hypot(p.x - tx, p.y - ty) >= r * 2 + 2)
      if (ok) { placed.push({ x: tx, y: ty }); return [tx, ty] }
      offset += step
    }
    placed.push({ x: cx, y: cy }); return [cx, cy]
  }

  lines.forEach((line, idx) => {
    const num = idx + 1
    const color = bandColor(num)
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth   = line.isThrough ? 2 : 1.5
    ctx.setLineDash(line.isThrough ? [8, 4] : [4, 4])
    ctx.globalAlpha = 0.85

    let lx1, ly1, lx2, ly2, baseCX, baseCY
    if (line.type === 'v') {
      const [lx] = worldToScreen(bx + line.pos, 0)
      lx1 = lx; ly1 = bsy; lx2 = lx; ly2 = bsy + bsh
      baseCX = lx; baseCY = bsy + r + 2
    } else {
      const [, ly] = worldToScreen(0, line.pos)
      lx1 = bsx; ly1 = ly; lx2 = bsx + bsw; ly2 = ly
      baseCX = bsx + r + 2; baseCY = ly
    }

    ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke()
    ctx.setLineDash([])

    const [cx, cy] = findSlot(baseCX, baseCY, line.type)
    ctx.globalAlpha = 1; ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#000'; ctx.font = 'bold 9px system-ui'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(num, cx, cy)
    ctx.restore()
  })
}

function drawTray() {
  if (store.boards.length === 0) return
  const rects = getTrayRects()
  const pad = 12
  const [trayScreenX, trayScreenY] = worldToScreen(TRAY_PAD_LEFT, store.getTotalWorldHeight() + TRAY_GAP_MM)
  const cw = canvasEl.value.width / dpr

  // Background strip — always shown
  const bgX = trayScreenX - pad
  const bgY = trayScreenY - pad
  const firstBoardW = store.boards[0] ? store.boards[0].width * view.scale : 200
  const bgW = rects.length > 0
    ? (rects[rects.length - 1].sx + rects[rects.length - 1].sw) - trayScreenX + pad * 2
    : firstBoardW + pad * 2
  const bgH = rects.length > 0
    ? Math.max(TRAY_MIN_PX, ...rects.map(r => r.sh)) + pad * 2
    : TRAY_MIN_PX + pad * 2
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.04)'
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(bgX, bgY, bgW, bgH, 8); else ctx.rect(bgX, bgY, bgW, bgH)
  ctx.fill(); ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = 'bold 13px system-ui'
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'
  ctx.fillText('未排入碎片', bgX + 4, bgY - 4)
  if (rects.length === 0) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('全部已排入', bgX + bgW / 2, bgY + bgH / 2)
  }
  ctx.restore()

  for (const r of rects) {
    const isDragging = drag.active && drag.mode === 'tray' && drag.trayPiece?.pieceId === r.pieceId
    ctx.save()
    ctx.globalAlpha = isDragging ? 0.3 : 1
    ctx.fillStyle = r.piece.color + 'cc'
    ctx.fillRect(r.sx, r.sy, r.sw, r.sh)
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

function drawGhost(piece, mx, my) {
  const sw = piece.width  * view.scale
  const sh = piece.height * view.scale
  const sx = mx - sw / 2
  const sy = my - sh / 2
  ctx.save()
  ctx.globalAlpha = 0.7
  ctx.fillStyle = piece.color + 'cc'
  ctx.fillRect(sx, sy, sw, sh)
  ctx.restore()
}

// ── Hit testing ───────────────────────────────────────────────────────────────
function getPlacementAt(mx, my) {
  const [wx, wy] = screenToWorld(mx, my)
  for (let i = store.placements.length - 1; i >= 0; i--) {
    const pl = store.placements[i]
    const board = store.boards.find(b => b.id === pl.boardId)
    if (!board) continue
    const bx = store.getBoardWorldX(board.id)
    const r  = store.getPlacementRect(pl)
    if (!r) continue
    if (wx >= bx + r.x && wx <= bx + r.x + r.w && wy >= r.y && wy <= r.y + r.h) return pl
  }
  return null
}

// ── Snap ──────────────────────────────────────────────────────────────────────
const SNAP_PX = 10
function computeSnap(pl, rawX, rawY) {
  const board = store.boards.find(b => b.id === pl.boardId)
  const piece = store.pieces.find(p => p.id === pl.pieceId)
  if (!board || !piece) return { x: rawX, y: rawY, snappedX: false, snappedY: false }

  const pw = pl.rotated ? piece.height : piece.width
  const ph = pl.rotated ? piece.width  : piece.height
  const kerf = store.kerfMm || 0
  const threshold = SNAP_PX / view.scale

  const xCands = [0, board.width - pw]
  const yCands = [0, board.height - ph]

  for (const other of store.placements) {
    if (other.id === pl.id || other.boardId !== pl.boardId) continue
    const or = store.getPlacementRect(other)
    if (!or) continue
    xCands.push(or.x, or.x + or.w - pw, or.x + or.w + kerf, or.x - pw - kerf)
    yCands.push(or.y, or.y + or.h - ph, or.y + or.h + kerf, or.y - ph - kerf)
  }

  let snapX = rawX, bestDX = threshold
  for (const cx of xCands) { const d = Math.abs(rawX - cx); if (d < bestDX) { bestDX = d; snapX = cx } }

  let snapY = rawY, bestDY = threshold
  for (const cy of yCands) { const d = Math.abs(rawY - cy); if (d < bestDY) { bestDY = d; snapY = cy } }

  snapX = Math.max(0, Math.min(snapX, board.width  - pw))
  snapY = Math.max(0, Math.min(snapY, board.height - ph))
  return { x: snapX, y: snapY, snappedX: snapX !== rawX, snappedY: snapY !== rawY }
}

// ── Pointer helpers ───────────────────────────────────────────────────────────
function getCanvasXY(e) {
  const rect = canvasEl.value.getBoundingClientRect()
  return [e.clientX - rect.left, e.clientY - rect.top]
}

function getCanvasXYFromClient(cx, cy) {
  const rect = canvasEl.value.getBoundingClientRect()
  return [cx - rect.left, cy - rect.top]
}

// ── Pointer helpers ────────────────────────────────────────────────────────────
function getPinchInfo() {
  const pts = [...activePointers.values()]
  const dx = pts[1].x - pts[0].x; const dy = pts[1].y - pts[0].y
  return {
    dist: Math.sqrt(dx * dx + dy * dy),
    midX: (pts[0].x + pts[1].x) / 2,
    midY: (pts[0].y + pts[1].y) / 2,
  }
}

// ── Event handlers ────────────────────────────────────────────────────────────
function onPointerdown(e) {
  canvasEl.value.setPointerCapture(e.pointerId)
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })

  if (activePointers.size === 2) {
    // Enter pinch mode - cancel any in-progress drag/pan
    if (drag.active) {
      if (drag.mode === 'tray') {
        drag.active = false; drag.mode = 'placement'; drag.trayPiece = null
        snapGuides.x = null; snapGuides.y = null
      } else {
        const pl = store.placements.find(p => p.id === drag.placementId)
        if (pl) { pl.boardId = drag.startBoardId; pl.x = drag.startPX; pl.y = drag.startPY }
        drag.active = false
      }
    }
    pan.active = false
    const info = getPinchInfo()
    pinch.active = true; pinch.dist = info.dist; pinch.midX = info.midX; pinch.midY = info.midY
    render(); return
  }

  hideCtxMenu()
  if (e.button === 2) return
  const [mx, my] = getCanvasXY(e)

  if (spaceDown.value) {
    pan.active = true; pan.lastX = mx; pan.lastY = my
    e.preventDefault(); return
  }

  const pl = getPlacementAt(mx, my)
  if (pl) {
    drag.active = true; drag.mode = 'placement'; drag.placementId = pl.id
    drag.startMX = mx; drag.startMY = my; drag.startPX = pl.x; drag.startPY = pl.y
    drag.startBoardId = pl.boardId
    e.preventDefault()
  } else {
    const trayRects = getTrayRects()
    const hit = trayRects.find(r => mx >= r.sx && mx <= r.sx + r.sw && my >= r.sy && my <= r.sy + r.sh)
    if (hit) {
      drag.active = true; drag.mode = 'tray'
      drag.trayPiece = { pieceId: hit.pieceId, piece: hit.piece }
      drag.ghostX = mx; drag.ghostY = my
      e.preventDefault()
    }
  }
}

function onPointermove(e) {
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }

  if (pinch.active && activePointers.size === 2) {
    const info = getPinchInfo()
    const scaleDelta = info.dist / pinch.dist
    const ns = Math.min(5, Math.max(0.02, view.scale * scaleDelta))
    // Zoom around pinch midpoint
    const [cmx, cmy] = getCanvasXYFromClient(pinch.midX, pinch.midY)
    view.offsetX = cmx - (cmx - view.offsetX) * (ns / view.scale)
    view.offsetY = cmy - (cmy - view.offsetY) * (ns / view.scale)
    view.scale = ns
    // Pan by midpoint delta
    const [nmx, nmy] = getCanvasXYFromClient(info.midX, info.midY)
    const [omx, omy] = getCanvasXYFromClient(pinch.midX, pinch.midY)
    view.offsetX += nmx - omx; view.offsetY += nmy - omy
    pinch.dist = info.dist; pinch.midX = info.midX; pinch.midY = info.midY
    render(); return
  }

  const [mx, my] = getCanvasXY(e)

  if (pan.active) {
    view.offsetX += mx - pan.lastX; view.offsetY += my - pan.lastY
    pan.lastX = mx; pan.lastY = my; render(); return
  }
  if (!drag.active) return

  if (drag.mode === 'tray') {
    drag.ghostX = mx; drag.ghostY = my
    // Compute snap guides while hovering over a board
    const piece = drag.trayPiece?.piece
    if (piece) {
      const [wx, wy] = screenToWorld(mx, my)
      let hoverBoard = null
      for (const board of store.boards) {
        const bx = store.getBoardWorldX(board.id)
        if (wx >= bx && wx <= bx + board.width && wy >= 0 && wy <= board.height) { hoverBoard = board; break }
      }
      if (hoverBoard) {
        const bx = store.getBoardWorldX(hoverBoard.id)
        const pw = piece.width; const ph = piece.height
        const rawLocalX = wx - bx - pw / 2
        const rawLocalY = wy - ph / 2
        const fakePl = { id: -1, boardId: hoverBoard.id, pieceId: piece.id, x: rawLocalX, y: rawLocalY, rotated: false }
        const snapped = computeSnap(fakePl, rawLocalX, rawLocalY)
        snapGuides.x = snapped.snappedX ? snapped.x : null
        snapGuides.y = snapped.snappedY ? snapped.y : null
        // Move ghost to snapped screen position
        const [gx, gy] = worldToScreen(bx + snapped.x + pw / 2, snapped.y + ph / 2)
        drag.ghostX = gx; drag.ghostY = gy
      } else {
        snapGuides.x = null; snapGuides.y = null
      }
    }
    render(); return
  }

  const pl = store.placements.find(p => p.id === drag.placementId)
  if (!pl) return

  const dx = (mx - drag.startMX) / view.scale
  const dy = (my - drag.startMY) / view.scale

  // Compute world-space position of piece top-left
  const startWorldX = store.getBoardWorldX(drag.startBoardId) + drag.startPX
  const rawWorldX = startWorldX + dx
  const rawWorldY = drag.startPY + dy

  // Find which board the piece center is over
  const piece = store.pieces.find(p => p.id === pl.pieceId)
  const pw = pl.rotated ? piece.height : piece.width
  const centerX = rawWorldX + pw / 2

  let targetBoard = null
  for (const board of store.boards) {
    const bx = store.getBoardWorldX(board.id)
    if (centerX >= bx && centerX <= bx + board.width) { targetBoard = board; break }
  }
  if (!targetBoard) {
    // Snap to closest board
    let minDist = Infinity
    for (const board of store.boards) {
      const bx = store.getBoardWorldX(board.id)
      const d = Math.min(Math.abs(centerX - bx), Math.abs(centerX - bx - board.width))
      if (d < minDist) { minDist = d; targetBoard = board }
    }
  }

  // Switch board if needed
  pl.boardId = targetBoard.id

  const localX = rawWorldX - store.getBoardWorldX(targetBoard.id)
  const snapped = computeSnap(pl, localX, rawWorldY)
  pl.x = snapped.x; pl.y = snapped.y
  snapGuides.x = snapped.snappedX ? snapped.x : null
  snapGuides.y = snapped.snappedY ? snapped.y : null
  render()
}

function onPointerup(e) {
  activePointers.delete(e.pointerId)

  if (pinch.active) {
    if (activePointers.size < 2) pinch.active = false
    render(); return
  }

  if (pan.active) { pan.active = false; return }
  if (!drag.active) return

  const [mx, my] = getCanvasXY(e)

  // ── Tray mode: drop ghost onto board ────────────────────────────────────────
  if (drag.mode === 'tray') {
    const piece = drag.trayPiece?.piece
    if (piece) {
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
        const rawLocalX = Math.max(0, Math.min(wx - bx - pw/2, targetBoard.width  - pw))
        const rawLocalY = Math.max(0, Math.min(wy       - ph/2, targetBoard.height - ph))
        const fakePl = { id: -1, boardId: targetBoard.id, pieceId: piece.id, x: rawLocalX, y: rawLocalY, rotated: false }
        const snapped = computeSnap(fakePl, rawLocalX, rawLocalY)
        const localX = snapped.x; const localY = snapped.y
        const newPl = store.addPlacement(targetBoard.id, piece.id, Math.round(localX), Math.round(localY), false)
        const overlap = store.placementOverlapsOthers(newPl)
        const fits    = store.placementFitsOnBoard(newPl, targetBoard)
        if (overlap || !fits) {
          store.removePlacement(newPl.id)
          piece.qty += 1  // compensate for removePlacement's decrement
          if (overlap) flashConflict(overlap, targetBoard.id)
          showToast('碎片冲突，无法放置')
        }
      }
    }
    snapGuides.x = null; snapGuides.y = null
    drag.active = false; drag.mode = 'placement'; drag.trayPiece = null
    render(); return
  }

  // ── Placement mode ───────────────────────────────────────────────────────────
  const pl = store.placements.find(p => p.id === drag.placementId)
  if (pl) {
    pl.x = Math.round(pl.x); pl.y = Math.round(pl.y)

    // Drop outside all boards → return piece to tray
    const [wx, wy] = screenToWorld(mx, my)
    const piece = store.pieces.find(p => p.id === pl.pieceId)
    const pw = pl.rotated ? piece.height : piece.width
    const onAnyBoard = store.boards.some(b => {
      const bx = store.getBoardWorldX(b.id)
      return wx >= bx && wx <= bx + b.width && wy >= 0 && wy <= b.height
    })
    if (!onAnyBoard) {
      piece.qty += 1  // compensate for removePlacement's decrement
      store.removePlacement(pl.id)
      snapGuides.x = null; snapGuides.y = null
      drag.active = false; drag.mode = 'placement'
      render(); return
    }

    const overlap = store.placementOverlapsOthers(pl)
    if (overlap) {
      pl.boardId = drag.startBoardId; pl.x = drag.startPX; pl.y = drag.startPY
      flashConflict(overlap, pl.boardId)
      showToast('碎片冲突，已回到原位')
    }
  }
  snapGuides.x = null; snapGuides.y = null
  drag.active = false; render()
}

function onPointercancel(e) {
  activePointers.delete(e.pointerId)
  if (pinch.active && activePointers.size < 2) { pinch.active = false; render(); return }
  if (pan.active) { pan.active = false; return }
  if (drag.active) {
    if (drag.mode === 'tray') {
      drag.active = false; drag.mode = 'placement'; drag.trayPiece = null
      snapGuides.x = null; snapGuides.y = null
      render(); return
    }
    const pl = store.placements.find(p => p.id === drag.placementId)
    if (pl) { pl.boardId = drag.startBoardId; pl.x = drag.startPX; pl.y = drag.startPY }
    snapGuides.x = null; snapGuides.y = null
    drag.active = false; render()
  }
}

function onWheel(e) {
  e.preventDefault()
  const [mx, my] = getCanvasXY(e)
  const factor = e.deltaY < 0 ? 1.12 : 1/1.12
  const ns = Math.min(5, Math.max(0.02, view.scale * factor))
  view.offsetX = mx - (mx - view.offsetX) * (ns / view.scale)
  view.offsetY = my - (my - view.offsetY) * (ns / view.scale)
  view.scale = ns; render()
}

function onContextmenu(e) {
  e.preventDefault()
  const [mx, my] = getCanvasXY(e)
  const pl = getPlacementAt(mx, my)
  if (!pl) { hideCtxMenu(); return }
  ctxTarget = pl
  ctxMenu.x = e.clientX; ctxMenu.y = e.clientY; ctxMenu.visible = true
}

function hideCtxMenu() { ctxMenu.visible = false; ctxTarget = null }

function ctxRotate() {
  const pl = ctxTarget; hideCtxMenu(); if (!pl) return
  const board = store.boards.find(b => b.id === pl.boardId)
  const piece = store.pieces.find(p => p.id === pl.pieceId)
  if (!board || !piece) return
  const orig = pl.rotated; pl.rotated = !pl.rotated
  if (!store.placementFitsOnBoard(pl, board)) { pl.rotated = orig; showToast('旋转后超出边界，请先调整位置', 'warn'); return }
  if (store.placementOverlapsOthers(pl)) { pl.rotated = orig; showToast('旋转后与其他碎片重叠', 'warn'); return }
  render()
}

function ctxRemove() {
  const pl = ctxTarget; hideCtxMenu(); if (!pl) return
  store.removePlacement(pl.id); render()
}

function onKeydown(e) {
  if (e.code === 'Space' && !e.target.matches('input,textarea')) {
    e.preventDefault(); spaceDown.value = true
  }
}
function onKeyup(e) {
  if (e.code === 'Space') { spaceDown.value = false; pan.active = false }
}

function onDocClick(e) {
  if (ctxMenu.visible) hideCtxMenu()
}

// ── Conflict flash ────────────────────────────────────────────────────────────
function flashConflict(worldRect, boardId) {
  const bx = store.getBoardWorldX(boardId)
  const [sx, sy] = worldToScreen(bx + worldRect.x, worldRect.y)
  const f = {
    id: ++flashCounter,
    x: sx, y: sy,
    w: worldRect.w * view.scale,
    h: worldRect.h * view.scale,
  }
  flashList.push(f)
  setTimeout(() => { const i = flashList.findIndex(x => x.id === f.id); if (i !== -1) flashList.splice(i, 1) }, 500)
}

// ── Export PNG ────────────────────────────────────────────────────────────────
function buildExportCanvas(withCutLines) {
  const padding = 40; const reportH = 24 * store.boards.length + 20; const exportDpr = 2
  const tw = store.getTotalWorldWidth(); const th = store.getTotalWorldHeight()
  const scale = Math.min(1400 / tw, 1.5)
  const oc = document.createElement('canvas')
  oc.width  = (tw * scale + padding*2) * exportDpr
  oc.height = (th * scale + padding*2 + reportH) * exportDpr
  const c = oc.getContext('2d')
  c.scale(exportDpr, exportDpr)
  c.fillStyle = '#0f1117'; c.fillRect(0, 0, oc.width/exportDpr, oc.height/exportDpr)

  const bandColor = num => num <= 5 ? '#22d3ee' : num <= 10 ? '#f97316' : '#a78bfa'

  for (const board of store.boards) {
    const bx = store.getBoardWorldX(board.id)
    const sx = bx * scale + padding; const sy = padding
    const sw = board.width * scale; const sh = board.height * scale

    // Board fill
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(sx, sy, sw, sh)

    // Board label above
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.font = 'bold 11px system-ui'
    c.textAlign = 'left'; c.textBaseline = 'bottom'
    c.fillText(`${board.width}×${board.height}mm`, sx, sy - 4)

    for (const pl of store.placements.filter(p => p.boardId === board.id)) {
      const piece = store.pieces.find(p => p.id === pl.pieceId); if (!piece) continue
      const pw = pl.rotated ? piece.height : piece.width
      const ph = pl.rotated ? piece.width  : piece.height
      const px = sx + pl.x * scale; const py = sy + pl.y * scale
      const psw = pw * scale; const psh = ph * scale
      c.fillStyle = brightenColor(piece.color, -12, -10); c.fillRect(px, py, psw, psh)
      if (psw > 20 && psh > 12) {
        const fs = Math.min(11, Math.max(7, Math.min(psw, psh)/4))
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'
        c.font = `bold ${fs}px system-ui`
        if (piece.label && psh > fs*2.5) {
          c.fillText(piece.label, px + psw/2, py + psh/2 - fs*0.6)
          c.globalAlpha = 0.65; c.font = `${fs*0.85}px system-ui`
          c.fillText(`${pw}×${ph}`, px + psw/2, py + psh/2 + fs*0.7); c.globalAlpha = 1
        } else {
          c.fillText(piece.label || `${pw}×${ph}`, px + psw/2, py + psh/2)
        }
      }
    }

    if (withCutLines) {
      const lines = generateCutLines(board)
      const placed = []
      const r = 7
      function findSlot(cx, cy, axis) {
        const step = r * 2 + 3; let offset = 0
        for (let attempt = 0; attempt < 8; attempt++) {
          const tx = axis === 'v' ? cx : cx + offset
          const ty = axis === 'v' ? cy + offset : cy
          if (placed.every(p => Math.hypot(p.x - tx, p.y - ty) >= r * 2 + 2)) {
            placed.push({ x: tx, y: ty }); return [tx, ty]
          }
          offset += step
        }
        placed.push({ x: cx, y: cy }); return [cx, cy]
      }
      lines.forEach((line, idx) => {
        const num = idx + 1; const color = bandColor(num)
        c.save()
        c.strokeStyle = color; c.lineWidth = line.isThrough ? 1.5 : 1
        c.setLineDash(line.isThrough ? [6, 3] : [3, 3]); c.globalAlpha = 0.9
        let lx1, ly1, lx2, ly2, baseCX, baseCY
        if (line.type === 'v') {
          const lx = sx + line.pos * scale
          lx1 = lx; ly1 = sy; lx2 = lx; ly2 = sy + sh; baseCX = lx; baseCY = sy + r + 2
        } else {
          const ly = sy + line.pos * scale
          lx1 = sx; ly1 = ly; lx2 = sx + sw; ly2 = ly; baseCX = sx + r + 2; baseCY = ly
        }
        c.beginPath(); c.moveTo(lx1, ly1); c.lineTo(lx2, ly2); c.stroke()
        c.setLineDash([])
        const [cx, cy] = findSlot(baseCX, baseCY, line.type)
        c.globalAlpha = 1; c.fillStyle = color
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill()
        c.fillStyle = '#000'; c.font = 'bold 8px system-ui'
        c.textAlign = 'center'; c.textBaseline = 'middle'
        c.fillText(num, cx, cy)
        c.restore()
      })
    }
  }

  const stats = store.getStats()
  const reportY = th * scale + padding * 2
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.font = '11px system-ui'
  c.textAlign = 'left'; c.textBaseline = 'top'
  stats.forEach(({ board, pct }, i) => {
    c.fillText(`板材 ${i+1}: ${board.width}×${board.height}mm  利用率 ${pct.toFixed(1)}%`, padding, reportY + 8 + i*22)
  })
  return oc
}

function exportPng() {
  if (store.boards.length === 0) { showToast('画布为空，无法导出'); return }
  const withCut = store.showCutPath
  const date = new Date().toISOString().slice(0, 10)
  buildExportCanvas(withCut).toBlob(blob => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `layout-${date}${withCut ? '-cut' : ''}.png`
    a.click(); URL.revokeObjectURL(url)
    showToast('PNG 已导出')
  }, 'image/png')
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
let resizeObserver = null

onMounted(async () => {
  await nextTick()
  ctx = canvasEl.value.getContext('2d')
  noisePattern = ctx.createPattern(buildNoisePattern(), 'repeat')
  resizeCanvas()

  canvasEl.value.addEventListener('pointerdown',   onPointerdown)
  canvasEl.value.addEventListener('pointermove',   onPointermove)
  canvasEl.value.addEventListener('pointerup',     onPointerup)
  canvasEl.value.addEventListener('pointercancel', onPointercancel)
  canvasEl.value.addEventListener('wheel',         onWheel, { passive: false })
  canvasEl.value.addEventListener('contextmenu',   onContextmenu)
  document.addEventListener('keydown',  onKeydown)
  document.addEventListener('keyup',   onKeyup)
  document.addEventListener('click',   onDocClick)

  resizeObserver = new ResizeObserver(resizeCanvas)
  resizeObserver.observe(containerEl.value)
})

onUnmounted(() => {
  if (!canvasEl.value) return
  canvasEl.value.removeEventListener('pointerdown',   onPointerdown)
  canvasEl.value.removeEventListener('pointermove',   onPointermove)
  canvasEl.value.removeEventListener('pointerup',     onPointerup)
  canvasEl.value.removeEventListener('pointercancel', onPointercancel)
  canvasEl.value.removeEventListener('wheel',         onWheel)
  canvasEl.value.removeEventListener('contextmenu',   onContextmenu)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('keyup',  onKeyup)
  document.removeEventListener('click',  onDocClick)
  resizeObserver?.disconnect()
})

// Re-render on store changes
watch(() => [store.placements.length, store.boards.length, store.showCutPath], render, { deep: false })
watch(() => store.placements.map(p => `${p.x},${p.y},${p.rotated}`).join('|'), render)
watch(() => store.pieces.map(p => p.qty).join(','), render)

defineExpose({ fitView, exportPng })
</script>
