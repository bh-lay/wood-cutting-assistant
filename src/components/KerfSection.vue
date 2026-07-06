<template>
  <section class="px-4 py-3 border-b border-white/5">
    <h3 class="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-400 mb-3">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="7" width="9" height="10" rx="1"/><rect x="13" y="7" width="9" height="10" rx="1"/></svg>
      锯切设置
    </h3>
    <div class="flex items-center gap-2">
      <label class="text-xs text-slate-400 w-24 shrink-0">锯切线宽 (mm)</label>
      <input type="number" :value="store.kerfMm" @change="e => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= 0) store.kerfMm = v }"
        min="0" max="10" step="0.5"
        class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
    </div>
  </section>
</template>

<script setup>
import { useLayoutStore } from '../stores/layout.js'

const store = useLayoutStore()
</script>
