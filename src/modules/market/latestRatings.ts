export interface LatestRatingsProps {
  data: {
    title?: string
    headers: string[]
    rows: any[]
  }
}

export function useLatestRatings(_props: LatestRatingsProps) {
  // 判断是否为数值
  const isNumeric = (val: unknown) => {
    if (val == null) return false
    const s = String(val).trim()
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
  }

  // 数值分类（正负颜色）
  const classifyNumeric = (val: unknown) => {
    const s = String(val).trim()
    if (/^\-/.test(s)) return 'num-down'
    if (/^\+/.test(s)) return 'num-up'
    return ''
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

  return {
    isNumeric,
    classifyNumeric,
    getRatingClass
  }
}