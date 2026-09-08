<template>
  <div ref="appRoot" class="contents">
    <!-- Full-screen canvas layer -->
    <CanvasView ref="canvasView" />

    <!-- Fixed overlay: navbar -->
    <Toolbar ref="toolbar" @export-png="canvasView?.exportPng()" @load-done="onLoadDone" @layout-done="onBoardsChanged" />

    <!-- Fixed overlay: sidebar (desktop) / drawer (mobile) -->
    <SidePanel :open="sidebarOpen" @close="sidebarOpen = false"
      @boards-changed="onBoardsChanged" @open-import="importVisible = true"
      @load-json="toolbar?.loadJson()" @save-json="toolbar?.saveJson()" @export-png="canvasView?.exportPng()" />

    <!-- Mobile FAB to open sidebar -->
    <button v-if="isMobile" @click="sidebarOpen = !sidebarOpen"
      class="fixed z-50 flex items-center justify-center rounded-full shadow-lg transition-all duration-200"
      style="bottom:16px;left:16px;width:48px;height:48px;background:rgba(22,25,35,0.92);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(16px);">
      <svg v-if="!sidebarOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>

    <!-- Fixed overlay: stats -->
    <StatsOverlay />

    <!-- Toast -->
    <div v-if="toast.visible.value"
      :class="['toast', toast.type.value === 'warn' ? 'toast-warn' : toast.type.value === 'error' ? 'toast-error' : '']">
      {{ toast.msg.value }}
    </div>

    <ImportModal v-model="importVisible" />
  </div>
</template>

<script setup>
import { ref, provide, onMounted, onUnmounted } from 'vue'

import Toolbar      from './components/Toolbar.vue'
import SidePanel    from './components/SidePanel.vue'
import CanvasView   from './components/CanvasView.vue'
import ImportModal  from './components/ImportModal.vue'
import StatsOverlay from './components/StatsOverlay.vue'
import { useLayoutStore } from './stores/layout.js'
import { useToast } from './composables/useToast.js'

const store = useLayoutStore()
const toast = useToast()

const canvasView    = ref(null)
const toolbar       = ref(null)
const importVisible = ref(false)
const appRoot       = ref(null)
const isMobile      = ref(false)
const sidebarOpen   = ref(false)

provide('isMobile', isMobile)

let bpObserver = null
function updateBreakpoint(width) {
  const mobile = width < 768
  isMobile.value = mobile
  document.documentElement.dataset.mobile = mobile ? '1' : ''
  if (!mobile) sidebarOpen.value = false
}

function onBoardsChanged() {
  canvasView.value?.fitView()
}

function onLoadDone() {
  canvasView.value?.fitView()
}

onMounted(async () => {
  bpObserver = new ResizeObserver(entries => {
    updateBreakpoint(entries[0].contentRect.width)
  })
  bpObserver.observe(document.documentElement)
  updateBreakpoint(document.documentElement.getBoundingClientRect().width)

  const sampleName = new URLSearchParams(location.search).get('sample')
  if (sampleName && !/[^a-zA-Z0-9-]/.test(sampleName)) {
    try {
      const res = await fetch('./samples/' + sampleName + '.json')
      if (!res.ok) throw new Error('not found')
      store.deserialize(await res.text())
      requestAnimationFrame(() => requestAnimationFrame(() => canvasView.value?.fitView()))
      return
    } catch {
      // fallthrough to default
    }
  }
  store.addBoard(2440, 1220)
  requestAnimationFrame(() => requestAnimationFrame(() => canvasView.value?.fitView()))
})

onUnmounted(() => bpObserver?.disconnect())
</script>
