export interface EarningsPerShareProps {
  data: {
    title?: string
    headers: string[]
    rows: any[]
  }
}

export function useEarningsPerShare(props: EarningsPerShareProps) {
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

  // 格式化单元格内容
  const formatCell = (cell: any) => {
    if (cell == null) return '--'
    return cell
  }

  // 行点击事件处理
  const onRowClick = (row: any[], index: number) => {
    console.log('Row clicked:', row, 'Index:', index)
  }

  return {
    isNumeric,
    classifyNumeric,
    formatCell,
    onRowClick
  }
}