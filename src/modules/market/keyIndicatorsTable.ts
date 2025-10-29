export interface KeyIndicatorsTableProps {
  data: {
    title?: string
    headers: string[]
    rows: any[]
  }
}

export function useKeyIndicatorsTable(_props: KeyIndicatorsTableProps) {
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

  // 格式化数值
  const formatValue = (val: any) => {
    if (val == null) return '--'
    return val
  }

  return {
    isNumeric,
    classifyNumeric,
    formatValue
  }
}