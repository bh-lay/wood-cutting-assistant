<template>
  <section class="px-4 py-3 border-b border-white/5">
    <h3 class="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-400 mb-3">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      碎片板材
      <button @click="$emit('open-import')" title="导入物料清单"
        class="ml-auto flex items-center gap-1 px-2 py-0.5 rounded text-slate-400 hover:text-orange-300 hover:bg-white/5 transition-colors text-xs normal-case tracking-normal font-normal">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        导入
      </button>
    </h3>

    <div class="flex flex-col gap-2 mb-3">
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">宽 (mm)</label>
        <input v-model.number="pieceW" type="number" min="1" placeholder="300"
          class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">高 (mm)</label>
        <input v-model.number="pieceH" type="number" min="1" placeholder="200"
          class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">数量</label>
        <NumInput v-model="pieceQty" :min="1" :max="9999" class="flex-1" @enter="addPiece" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">标签</label>
        <input v-model="pieceLabel" type="text" placeholder="（可选）"
          @keydown.enter="addPiece"
          class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
      </div>
    </div>

    <div class="flex flex-col gap-1.5 mb-2">
      <button @click="addPiece"
        class="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 active:scale-[0.97] text-white text-sm font-medium rounded-md py-2 transition-all duration-150">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        添加碎片
      </button>
    </div>

    <div class="flex flex-col gap-1">
      <div v-for="piece in store.pieces" :key="piece.id"
        :class="['flex items-center gap-2 bg-[#1c2333] hover:bg-[#21293d] border border-white/5 rounded-md px-2 py-2 transition-all duration-150 hover:-translate-y-px',
                 store.unplacedPieceIds.has(piece.id) ? 'border-orange-500/30 bg-orange-950/20' : '']">
        <div class="piece-color-swatch rounded-sm shrink-0 w-1 self-stretch" :style="{ background: piece.color }"></div>
        <div class="flex-1 min-w-0">
          <div class="text-sm text-slate-200 font-medium truncate">{{ piece.label || `碎片 #${piece.id}` }}</div>
          <div class="text-xs font-mono text-slate-500">{{ piece.width }}×{{ piece.height }}mm{{ store.unplacedPieceIds.has(piece.id) ? ' · 未排入' : '' }}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <NumInput :modelValue="piece.qty" :min="1" :max="9999" class="w-24"
            @update:modelValue="v => store.updatePieceQty(piece.id, v)" />
        </div>
        <button @click="store.removePiece(piece.id)" title="删除" aria-label="删除碎片"
          :class="delBtnClass">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, inject, computed } from 'vue'
import { useLayoutStore } from '../stores/layout.js'
import { useToast } from '../composables/useToast.js'
import NumInput from './NumInput.vue'

const store = useLayoutStore()
const { showToast } = useToast()
const isMobile = inject('isMobile', ref(false))
const delBtnClass = computed(() =>
  isMobile.value
    ? 'text-slate-500 hover:text-red-400 transition-colors cursor-pointer rounded flex items-center justify-center w-11 h-11'
    : 'text-slate-500 hover:text-red-400 transition-colors cursor-pointer p-1 rounded'
)

const _last = { w: null, h: null }

function initDefault(field) {
  if (_last[field] !== null) return _last[field]
  if (store.pieces.length > 0) return store.pieces[store.pieces.length - 1][field === 'w' ? 'width' : 'height']
  return field === 'w' ? 300 : 200
}

const pieceW     = ref(initDefault('w'))
const pieceH     = ref(initDefault('h'))
const pieceQty   = ref(1)
const pieceLabel = ref('')

const emit = defineEmits(['open-import', 'layout-changed'])

function addPiece() {
  const w   = parseInt(pieceW.value)
  const h   = parseInt(pieceH.value)
  const qty = parseInt(pieceQty.value) || 1
  const lbl = pieceLabel.value.trim()
  if (!pieceW.value || isNaN(w) || w < 1 || w > 10000) { showToast('宽度必须为 1–10000 的正整数', 'warn'); return }
  if (!pieceH.value || isNaN(h) || h < 1 || h > 10000) { showToast('高度必须为 1–10000 的正整数', 'warn'); return }
  if (qty < 1 || qty > 9999) { showToast('数量必须为 1–9999', 'warn'); return }

  const fitsAny = store.boards.some(b =>
    (w <= b.width && h <= b.height) || (h <= b.width && w <= b.height)
  )
  if (store.boards.length > 0 && !fitsAny) {
    showToast('警告：该碎片超出所有大板材，无法排布', 'warn', 3500)
  }

  _last.w = w; _last.h = h
  store.addPiece(w, h, qty, lbl)
  pieceW.value = w
  pieceH.value = h
  pieceQty.value = 1
  pieceLabel.value = ''
  emit('layout-changed')
}
</script>
