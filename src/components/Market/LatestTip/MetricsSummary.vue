<template>
  <div class="metrics" v-if="summary && summary.length">
    <div class="metric-line" v-for="(line, i) in summary" :key="i">
      <span v-for="(part, idx) in splitParts(line)" :key="idx" :class="part.type">{{ part.text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ summary?: string[] }>()

const splitParts = (line: string) => {
  const parts: { text: string; type: string }[] = []
  const regex = /([-+]?\d[\d,.]*\d|[-+]?\d)(%|亿|万|元)?/g
  let lastIndex = 0
  let m: RegExpExecArray | null

  // 判断趋势关键词
  const context = line
  const hasYoY = /同比/.test(context)
  const hasMoM = /环比/.test(context)

  while ((m = regex.exec(line))) {
    if (m.index > lastIndex) parts.push({ text: line.slice(lastIndex, m.index), type: 'txt' })
    const raw = m[0]
    const isNeg = /^-/.test(raw) || /降|减少|下降/.test(context.slice(Math.max(0, m.index - 8), m.index + 8))
    const isPos = /^\+/.test(raw) || /增|增长|上升/.test(context.slice(Math.max(0, m.index - 8), m.index + 8))
    let cls = 'num'
    if (isNeg) cls = 'num-down'
    else if (isPos) cls = 'num-up'
    parts.push({ text: raw, type: cls })
    lastIndex = regex.lastIndex
  }
  if (lastIndex < line.length) parts.push({ text: line.slice(lastIndex), type: 'txt' })
  return parts
}
</script>

<style scoped>
.metrics { display: grid; grid-template-columns: 1fr; gap: 8px; margin-top: 8px; }
.metric-line { padding: 8px 10px; background: var(--el-fill-color); border: 1px solid var(--el-border-color-lighter); border-radius: 8px; color: var(--el-text-color-primary); font-size: 13px; line-height: 1.6; }
.metric-line .num { font-weight: 700; color: var(--el-text-color-primary); font-variant-numeric: tabular-nums; }
.metric-line .num-up { font-weight: 800; color: #1a7f37; font-variant-numeric: tabular-nums; }
.metric-line .num-down { font-weight: 800; color: #a61d24; font-variant-numeric: tabular-nums; }
.metric-line .txt { opacity: .85; }
</style> 