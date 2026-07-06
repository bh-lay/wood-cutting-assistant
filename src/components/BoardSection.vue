<template>
  <section class="px-4 py-3 border-b border-white/5">
    <h3 class="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-orange-400 mb-3">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="7" width="20" height="10" rx="2"/></svg>
      大板材设置
    </h3>

    <div class="flex flex-col gap-2 mb-3">
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">宽 (mm)</label>
        <input v-model.number="boardW" type="number" min="1" max="10000" placeholder="2440"
          @keydown.enter="addBoard"
          class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-slate-400 w-16 shrink-0">高 (mm)</label>
        <input v-model.number="boardH" type="number" min="1" max="10000" placeholder="1220"
          @keydown.enter="addBoard"
          class="flex-1 bg-[#0f1117] border border-white/10 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30" />
      </div>
    </div>

    <button @click="addBoard"
      class="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 active:scale-[0.97] text-white text-sm font-medium rounded-md py-2 transition-all duration-150">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      添加大板材
    </button>

    <div class="mt-2 flex flex-col gap-1">
      <div v-for="board in store.boards" :key="board.id"
        class="flex items-center gap-2 bg-[#1c2333] hover:bg-[#21293d] border border-white/5 rounded-md px-3 py-2 transition-colors duration-150">
        <div class="flex-1 min-w-0">
          <div class="text-sm text-slate-200 font-medium">{{ board.width }} × {{ board.height }} mm</div>
          <div class="text-xs text-slate-500 font-mono">板材 #{{ board.id }}</div>
        </div>
        <button @click="removeBoard(board.id)" title="删除" aria-label="删除板材"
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

// Module-level cache survives component re-mounts within the session
const _last = { w: null, h: null }

function initDefault(field) {
  if (_last[field] !== null) return _last[field]
  if (store.boards.length > 0) return store.boards[store.boards.length - 1][field === 'w' ? 'width' : 'height']
  return field === 'w' ? 2440 : 1220
}

const boardW = ref(initDefault('w'))
const boardH = ref(initDefault('h'))

const emit = defineEmits(['boards-changed'])

function addBoard() {
  const w = parseInt(boardW.value)
  const h = parseInt(boardH.value)
  if (!boardW.value || isNaN(w) || w < 1 || w > 10000) { showToast('宽度必须为 1–10000 的正整数', 'warn'); return }
  if (!boardH.value || isNaN(h) || h < 1 || h > 10000) { showToast('高度必须为 1–10000 的正整数', 'warn'); return }
  _last.w = w; _last.h = h
  store.addBoard(w, h)
  boardW.value = w
  boardH.value = h
  emit('boards-changed')
}

function removeBoard(id) {
  store.removeBoard(id)
  emit('boards-changed')
}
</script>
