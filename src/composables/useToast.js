import { ref } from 'vue'

const msg     = ref('')
const type    = ref('success')
const visible = ref(false)
let timer = null

export function useToast() {
  function showToast(message, toastType = 'success', duration = 2500) {
    msg.value  = message
    type.value = toastType
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => { visible.value = false }, duration)
  }

  return { msg, type, visible, showToast }
}
