import { computed } from 'vue'

export interface LatestTipData {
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

export function useComplexTable(props: { data?: LatestTipData }) {
  // 计算属性
  const hasLatestEvents = computed(() => {
    const events = props.data?.latestEvents
    if (!events) return false
    
    return (events.announcements?.length || 
            events.reports?.length || 
            events.dividends?.length || 
            events.specials?.length) > 0
  })
  
  const earningsTables = computed(() => {
    if (!props.data || !props.data.additionalTables) {
      return []
    }
    return props.data.additionalTables.filter(t => t.type === 'earnings') || []
  })
  
  const ratingsTables = computed(() => {
    if (!props.data || !props.data.additionalTables) {
      return []
    }
    return props.data.additionalTables.filter(t => t.type === 'ratings') || []
  })
  
  const otherTables = computed(() => {
    if (!props.data || !props.data.additionalTables) {
      return []
    }
    return props.data.additionalTables.filter(t => t.type !== 'earnings' && t.type !== 'ratings') || []
  })

  // 方法
  const isNumeric = (value: unknown) => {
    if (value == null) return false
    const s = String(value).trim()
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|元)?$/.test(s)
  }

  const classifyNumeric = (value: unknown) => {
    const s = String(value).trim()
    if (/^\-/.test(s)) return 'num-down'
    if (/^\+/.test(s)) return 'num-up'
    return ''
  }

  const getRatingClass = (rating: string) => {
    switch (rating) {
      case '买入':
        return 'rating-buy'
      case '增持':
        return 'rating-add'
      case '中性':
        return 'rating-neutral'
      case '卖出':
        return 'rating-sell'
      default:
        return ''
    }
  }

  return {
    hasLatestEvents,
    earningsTables,
    ratingsTables,
    otherTables,
    isNumeric,
    classifyNumeric,
    getRatingClass
  }
}
