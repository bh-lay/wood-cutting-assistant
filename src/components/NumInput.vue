<template>
  <div class="flex items-center bg-[#0f1117] border border-white/10 rounded-md overflow-hidden focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500/30 transition-all">
    <button type="button" @mousedown.prevent="step(-1)" @click.prevent
      :class="btnClass">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="5" y1="12" x2="19" y2="12"/></svg>
    </button>
    <input
      :value="modelValue"
      @input="onInput"
      @keydown="onKeydown"
      type="text"
      inputmode="numeric"
      :placeholder="placeholder"
      class="flex-1 min-w-0 bg-transparent px-1 py-1.5 text-sm text-slate-200 text-center focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
    />
    <button type="button" @mousedown.prevent="step(1)" @click.prevent
      :class="btnClass">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    </button>
  </div>
</template>

<script setup>
import { inject, ref, computed } from 'vue'

const isMobile = inject('isMobile', ref(false))
const btnClass = computed(() =>
  isMobile.value
    ? 'flex items-center justify-center shrink-0 text-slate-400 hover:text-orange-400 hover:bg-white/5 active:bg-white/10 transition-colors select-none w-11 h-11'
    : 'flex items-center justify-center w-8 h-8 shrink-0 text-slate-400 hover:text-orange-400 hover:bg-white/5 active:bg-white/10 transition-colors select-none'
)

const props = defineProps({
  modelValue: { type: Number, default: null },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 10000 },
  stepSize: { type: Number, default: 1 },
  placeholder: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue', 'enter'])

function clamp(v) {
  return Math.min(props.max, Math.max(props.min, v))
}

function step(dir) {
  const cur = Number(props.modelValue) || props.min
  emit('update:modelValue', clamp(cur + dir * props.stepSize))
}

function onInput(e) {
  const v = parseInt(e.target.value)
  if (!isNaN(v)) emit('update:modelValue', v)
  else if (e.target.value === '') emit('update:modelValue', null)
}

function onKeydown(e) {
  if (e.key === 'Enter') emit('enter')
  if (e.key === 'ArrowUp') { e.preventDefault(); step(1) }
  if (e.key === 'ArrowDown') { e.preventDefault(); step(-1) }
}
</script>
