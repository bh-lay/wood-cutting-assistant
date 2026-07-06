export function parseTxtLine(line) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) return null

  const norm = trimmed.replace(/[×X✕]/g, 'x').replace(/\s+x\s+/gi, 'x')
  const m = norm.match(/^(\d+)\s*x\s*(\d+)(?:\s+(\d+))?(?:\s+(.+))?$/i)
  if (!m) return { error: `无法解析：${line}` }

  const w   = parseInt(m[1], 10)
  const h   = parseInt(m[2], 10)
  const qty = m[3] ? parseInt(m[3], 10) : 1
  const lbl = m[4] ? m[4].trim() : ''

  if (w < 1 || w > 10000 || h < 1 || h > 10000) return { error: `尺寸超出范围：${line}` }
  if (qty < 1 || qty > 9999) return { error: `数量超出范围：${line}` }

  return { w, h, qty, lbl }
}
