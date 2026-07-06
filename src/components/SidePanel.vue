<template>
  <!-- Mobile backdrop -->
  <Transition name="fade">
    <div v-if="isMobile && open" class="fixed inset-0 z-40 bg-black/50" @click="$emit('close')" />
  </Transition>

  <aside class="fixed z-50 flex flex-col overflow-y-auto scrollbar-thin"
    :style="panelStyle">
    <!-- Mobile header with action buttons -->
    <div v-if="isMobile" class="flex items-center justify-between px-4 pt-4 pb-2 border-b border-white/10 shrink-0">
      <span class="text-sm font-semibold text-slate-200">工具面板</span>
      <div class="flex items-center gap-1">
        <button @click="$emit('load-json')" class="flex flex-col items-center gap-1 px-3 py-2 text-[11px] rounded-md text-slate-300 hover:bg-white/10 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          加载
        </button>
        <button @click="$emit('save-json')" class="flex flex-col items-center gap-1 px-3 py-2 text-[11px] rounded-md text-slate-300 hover:bg-white/10 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          保存
        </button>
        <button @click="$emit('export-png')" class="flex flex-col items-center gap-1 px-3 py-2 text-[11px] rounded-md text-slate-300 hover:bg-white/10 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          导出
        </button>
        <button @click="$emit('close')" class="flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-1">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <BoardSection @boards-changed="$emit('boards-changed')" />
    <PieceSection @open-import="$emit('open-import')" @layout-changed="$emit('boards-changed')" />
    <KerfSection />
  </aside>
</template>

<script setup>
import { inject, ref, computed } from 'vue'
import BoardSection from './BoardSection.vue'
import PieceSection from './PieceSection.vue'
import KerfSection  from './KerfSection.vue'

const props = defineProps({ open: { type: Boolean, default: false } })
defineEmits(['boards-changed', 'open-import', 'close', 'load-json', 'save-json', 'export-png'])

const isMobile = inject('isMobile', ref(false))

const panelStyle = computed(() => {
  const base = 'top:72px;bottom:8px;width:292px;border-radius:12px;background:rgba(22,25,35,0.88);backdrop-filter:blur(20px) saturate(180%);padding-top:16px;box-shadow:1px 0 0 rgba(255,255,255,0.06) inset, 0 8px 32px rgba(0,0,0,0.5);'
  if (!isMobile.value) {
    return base + 'left:8px;'
  }
  // Mobile drawer: slide in from left
  const translate = props.open ? 'translateX(0)' : 'translateX(-110%)'
  return base + 'left:0;top:0;bottom:0;border-radius:0 12px 12px 0;padding-top:0;transition:transform 0.28s cubic-bezier(0.4,0,0.2,1);transform:' + translate + ';'
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.22s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
