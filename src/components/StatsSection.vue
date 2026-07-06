<template>
  <section class="px-4 py-3">
    <h3 class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-3 pl-2 border-l-2 border-orange-500">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
      利用率统计
    </h3>

    <div v-if="store.placements.length === 0" class="text-sm text-slate-500 italic">
      暂无排布数据
    </div>

    <div v-else class="flex flex-col gap-3">
      <div v-for="{ board, usedArea, pct } in store.getStats()" :key="board.id" class="flex flex-col gap-1">
        <div class="text-xs text-slate-400 font-mono">{{ board.width }}×{{ board.height }}mm</div>
        <div class="h-2.5 rounded-full bg-white/5 overflow-hidden">
          <div class="h-full rounded-full transition-all duration-300"
            :style="{ width: pct + '%', background: 'linear-gradient(90deg, #22c55e 0%, #f97316 100%)' }">
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold leading-none" :class="pct >= 80 ? 'text-green-400' : pct >= 50 ? 'text-orange-400' : 'text-slate-300'">
            {{ pct.toFixed(1) }}%
          </span>
          <span class="text-xs text-slate-500 font-mono">已用 {{ (usedArea / 1e6).toFixed(3) }}m²</span>
        </div>
      </div>

      <div v-if="store.unplacedPieceIds.size > 0"
        class="flex items-center gap-2 bg-orange-950/30 border border-orange-500/30 rounded-md px-3 py-2 text-sm text-orange-300 mt-1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        有碎片未能排入，请增加板材
      </div>
    </div>
  </section>
</template>

<script setup>
import { useLayoutStore } from '../stores/layout.js'
const store = useLayoutStore()
</script>
