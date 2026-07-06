<template>
  <!-- Cut path toggle button (always visible when placements exist) -->
  <button v-if="store.placements.length > 0"
    @click="toggleCutPath"
    class="fixed z-40 flex items-center gap-1.5 text-sm font-medium"
    :style="cutBtnStyle">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    {{ store.showCutPath ? '隐藏路径' : '锯切路径' }}
  </button>

  <!-- Stats panel -->
  <div v-if="store.placements.length > 0"
    class="fixed z-40 flex flex-col gap-3"
    style="bottom:8px;right:8px;min-width:200px;border-radius:12px;padding:12px 16px;background:rgba(22,25,35,0.88);backdrop-filter:blur(20px) saturate(180%);box-shadow:0 1px 0 rgba(255,255,255,0.06) inset, 0 8px 32px rgba(0,0,0,0.5);">

    <div class="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-400">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
      利用率统计
    </div>

    <div v-for="{ board, usedArea, pct } in store.getStats()" :key="board.id" class="flex flex-col gap-1">
      <div class="text-xs text-slate-400 font-mono">{{ board.width }}×{{ board.height }}mm</div>
      <div class="h-1.5 rounded-full overflow-hidden" style="background:rgba(255,255,255,0.08)">
        <div class="h-full rounded-full transition-all duration-300"
          :style="{ width: pct + '%', background: 'linear-gradient(90deg, #22c55e 0%, #f97316 100%)' }">
        </div>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-xl font-bold leading-none"
          :class="pct >= 80 ? 'text-green-400' : pct >= 50 ? 'text-orange-400' : 'text-slate-300'">
          {{ pct.toFixed(1) }}%
        </span>
        <span class="text-xs text-slate-500 font-mono">{{ (usedArea / 1e6).toFixed(3) }}m²</span>
      </div>
    </div>

    <div v-if="store.unplacedPieceIds.size > 0"
      class="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-orange-300"
      style="background:rgba(120,60,0,0.2);border:1px solid rgba(249,115,22,0.3)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      有碎片未能排入
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useLayoutStore } from '../stores/layout.js'
import { useToast } from '../composables/useToast.js'

const store = useLayoutStore()
const { showToast } = useToast()

function toggleCutPath() {
  if (store.placements.length === 0) { showToast('请先完成碎片排布', 'warn'); return }
  store.showCutPath = !store.showCutPath
}

const cutBtnStyle = computed(() => {
  const active = store.showCutPath
  return `bottom:8px;left:308px;height:36px;padding:0 12px;border-radius:10px;` +
    (active
      ? 'background:rgba(249,115,22,0.15);border:1px solid rgba(249,115,22,0.35);color:#fcd34d;'
      : 'background:rgba(22,25,35,0.88);border:1px solid rgba(255,255,255,0.08);color:#94a3b8;') +
    'backdrop-filter:blur(20px) saturate(180%);box-shadow:0 8px 32px rgba(0,0,0,0.5);'
})
</script>
