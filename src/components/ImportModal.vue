<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center"
      style="background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);"
      @click.self="close">
      <div class="bg-[#161b22] border border-white/10 rounded-xl shadow-2xl w-[520px] max-w-[95vw] p-6 flex flex-col gap-4"
        style="animation: modalIn 0.22s ease">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-slate-200">导入物料清单</h2>
          <button @click="close" class="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="text-xs text-slate-500 bg-white/3 rounded-lg px-3 py-2 font-mono leading-relaxed">
          格式：宽x高 [数量] [标签]　例：<span class="text-slate-300">600x400 2 桌面</span><br>
          # 开头为注释行，数量和标签可省略
        </div>

        <textarea v-model="text" @input="onInput" ref="textareaRef"
          placeholder="300x500 3 侧板&#10;420x1200 桌面&#10;# 注释行"
          rows="8"
          class="w-full bg-[#0f1117] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 font-mono resize-none focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 placeholder-slate-600">
        </textarea>

        <div class="text-xs min-h-[18px]">
          <span v-if="validCount > 0" class="text-green-400">✓ {{ validCount }} 条有效物料</span>
          <span v-if="errorCount > 0" :class="['ml-3', validCount > 0 ? '' : '']" class="text-red-400">✕ {{ errorCount }} 行解析失败</span>
          <span v-if="validCount === 0 && errorCount === 0" class="text-slate-500">输入物料清单后预览</span>
        </div>

        <div class="flex gap-2 justify-end">
          <button @click="close"
            class="px-4 py-2 text-sm text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors cursor-pointer">
            取消
          </button>
          <button @click="doImport" :disabled="validCount === 0"
            class="px-4 py-2 text-sm text-white bg-orange-500 hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer font-medium">
            导入 {{ validCount > 0 ? `(${validCount} 种)` : '' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useLayoutStore } from '../stores/layout.js'
import { useToast } from '../composables/useToast.js'
import { parseTxtLine } from '../composables/useParseTxt.js'

const props = defineProps({ modelValue: Boolean })
const emit  = defineEmits(['update:modelValue'])

const store = useLayoutStore()
const { showToast } = useToast()

const text        = ref('')
const textareaRef = ref(null)
const visible     = computed(() => props.modelValue)

const parsed = computed(() => {
  return text.value.split('\n').map(parseTxtLine).filter(Boolean)
})
const validCount = computed(() => parsed.value.filter(r => !r.error).length)
const errorCount = computed(() => parsed.value.filter(r =>  r.error).length)

function onInput() {} // reactivity handled by v-model

watch(visible, v => {
  if (v) {
    text.value = ''
    nextTick(() => textareaRef.value?.focus())
  }
})

function close() { emit('update:modelValue', false) }

function doImport() {
  const valid = parsed.value.filter(r => !r.error)
  if (valid.length === 0) { showToast('没有可导入的物料', 'warn'); return }

  let added = 0
  for (const item of valid) {
    const fitsAny = store.boards.some(b =>
      (item.w <= b.width && item.h <= b.height) || (item.h <= b.width && item.w <= b.height)
    )
    if (store.boards.length > 0 && !fitsAny) continue
    store.addPiece(item.w, item.h, item.qty, item.lbl)
    added++
  }

  close()
  const totalQty = valid.reduce((s, i) => s + i.qty, 0)
  showToast(`已导入 ${added} 种物料 (共 ${totalQty} 件)`)
}

// Esc closes
function onKeydown(e) {
  if (e.key === 'Escape' && visible.value) close()
}
import { onMounted, onUnmounted } from 'vue'
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>
