<template>
  <header class="fixed z-50 flex items-center gap-3 px-5 select-none"
    style="top:8px;left:8px;right:8px;height:48px;border-radius:12px;background:rgba(15,17,23,0.55);backdrop-filter:blur(24px) saturate(180%);box-shadow:0 1px 0 rgba(255,255,255,0.07) inset, 0 8px 32px rgba(0,0,0,0.4);">
    <!-- Logo / title -->
    <div class="flex items-center gap-2.5 mr-2">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="#f97316" stroke="none"><rect x="2" y="2" width="6" height="13"/><rect x="10" y="2" width="12" height="6"/><rect x="10" y="10" width="7" height="5"/><rect x="2" y="17" width="9" height="5"/><rect x="13" y="17" width="9" height="5"/><rect x="19" y="10" width="3" height="5"/></svg>
      <span class="text-base font-semibold text-slate-200 tracking-tight">可视化拼板优化器</span>
    </div>

    <div class="w-px h-5 bg-white/10"></div>

    <!-- Auto layout -->
    <button @click="autoLayout"
      class="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-md bg-orange-500 hover:bg-orange-400 active:scale-[0.97] text-white transition-all duration-150">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      自动排布
    </button>

    <!-- Load/Save/Export: hidden on mobile -->
    <template v-if="!isMobile">
      <label class="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition-all duration-150 cursor-pointer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        加载方案
        <input type="file" accept=".json" class="hidden" ref="fileInput" @change="loadJson" />
      </label>

      <button @click="saveJson"
        class="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition-all duration-150">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        保存方案
      </button>

      <button @click="$emit('export-png')"
        class="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition-all duration-150">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        导出 PNG
      </button>
    </template>
    <!-- Hidden file input for mobile (triggered from sidebar) -->
    <input v-else type="file" accept=".json" class="hidden" ref="fileInput" @change="loadJson" />
  </header>
</template>

<script setup>
import { ref, inject } from 'vue'
import { useLayoutStore } from '../stores/layout.js'
import { useAutoLayout } from '../composables/useAutoLayout.js'
import { useToast } from '../composables/useToast.js'

const store = useLayoutStore()
const { runAutoLayout } = useAutoLayout()
const { showToast } = useToast()
const fileInput = ref(null)
const isMobile = inject('isMobile', ref(false))

const emit = defineEmits(['export-png', 'load-done', 'layout-done'])
defineExpose({ loadJson: () => fileInput.value?.click(), saveJson })

function autoLayout() {
  if (store.pieces.length === 0) { showToast('请先添加碎片', 'warn'); return }
  if (store.boards.length === 0) { showToast('请先添加大板材', 'warn'); return }
  const unplaced = runAutoLayout()
  emit('layout-done')
  if (unplaced > 0) {
    showToast(`${unplaced} 个碎片无法排入，请增加大板材或减少碎片`, 'warn', 4000)
  } else {
    showToast('自动排布完成 ✓')
  }
}


function saveJson() {
  const json = store.serialize()
  const blob = new Blob([json], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = `layout-${new Date().toISOString().slice(0,10)}.json`
  a.click(); URL.revokeObjectURL(url)
  showToast('方案已保存')
}

function loadJson(e) {
  const file = e.target.files[0]; if (!file) return
  const reader = new FileReader()
  reader.onload = ev => {
    try {
      store.deserialize(ev.target.result)
      showToast('方案加载成功 ✓')
      emit('load-done')
    } catch {
      showToast('文件格式不正确，无法加载', 'error')
    }
    fileInput.value.value = ''
  }
  reader.readAsText(file)
}
</script>
