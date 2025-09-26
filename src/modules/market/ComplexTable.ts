import { computed } from 'vue'

interface LatestTipData {
  indicatorsTable?: {
    title?: string
    headers: string[]
    rows: any[]
  }
  metricsSummary?: string[]
  latestEvents?: {
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
  additionalTables?: Array<{
    title: string
    type: string
    headers: string[]
    rows: any[]
  }>
}

export interface ComplexTableProps {
  data?: LatestTipData
}

export function useComplexTable(props: ComplexTableProps) {
  // 数值分类（正负颜色）
  const isNumeric = (val: unknown) => {
    if (val == null) return false
    const s = String(val).trim()
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
  }

  const classifyNumeric = (val: unknown) => {
    const s = String(val).trim()
    if (/^\-/.test(s)) return 'num num-down'
    if (/^\+/.test(s)) return 'num num-up'
    return 'num'
  }

  // 评级颜色分类
  const getRatingClass = (rating: string) => {
    const r = String(rating).trim()
    if (r.includes('买入')) return 'rating-buy'
    if (r.includes('增持')) return 'rating-add'
    if (r.includes('中性')) return 'rating-neutral'
    if (r.includes('减持') || r.includes('卖出')) return 'rating-sell'
    return ''
  }

  // 指标摘要解析
  const splitMetricParts = (line: string) => {
    const parts: { text: string; type: string }[] = []
    const regex = /([-+]?\d[\d,.]*\d|[-+]?\d)(%|亿|万|元)?/g
    let lastIndex = 0
    let m: RegExpExecArray | null

    while ((m = regex.exec(line))) {
      if (m.index > lastIndex) parts.push({ text: line.slice(lastIndex, m.index), type: 'txt' })
      const raw = m[0]
      const isNeg = /^-/.test(raw) || /降|减少|下降/.test(line.slice(Math.max(0, m.index - 8), m.index + 8))
      const isPos = /^\+/.test(raw) || /增|增长|上升/.test(line.slice(Math.max(0, m.index - 8), m.index + 8))
      let cls = 'num'
      if (isNeg) cls = 'num-down'
      else if (isPos) cls = 'num-up'
      parts.push({ text: raw, type: cls })
      lastIndex = regex.lastIndex
    }
    if (lastIndex < line.length) parts.push({ text: line.slice(lastIndex), type: 'txt' })
    return parts
  }

  return {
    isNumeric,
    classifyNumeric,
    getRatingClass,
    splitMetricParts
  }
}