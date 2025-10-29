export interface IndicatorsTableProps {
  table?: { 
    title?: string; 
    headers: string[]; 
    rows: any[] 
  }
}

export function useIndicatorsTable(_props: IndicatorsTableProps) {
  const isNumeric = (val: unknown) => {
    if (val == null) return false
    const s = String(val).trim()
    // 识别数字、千分位、百分号、带"亿/万/元"结尾
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
  }

  const classify = (val: unknown) => {
    const s = String(val).trim()
    if (/^\-/.test(s)) return 'num num-down'
    if (/^\+/.test(s)) return 'num num-up'
    return 'num'
  }

  return {
    isNumeric,
    classify
  }
}