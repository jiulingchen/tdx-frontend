// ComplexTable 组件逻辑
import { computed, type ComputedRef } from 'vue'

interface ComplexTableData {
  latestEvents?: {
    announcements?: any[]
    reports?: any[]
    dividends?: any[]
    specials?: any[]
  }
  additionalTables?: Array<{
    type: string
    [key: string]: any
  }>
  [key: string]: any
}

interface ComplexTableProps {
  data: ComplexTableData
}

export interface ComplexTableReturn {
  hasLatestEvents: ComputedRef<boolean>
  earningsTables: ComputedRef<any[]>
  ratingsTables: ComputedRef<any[]>
  otherTables: ComputedRef<any[]>
  isNumeric: (value: any) => boolean
  classifyNumeric: (value: number) => string
  getRatingClass: (rating: string) => string
}

export function useComplexTable(props: ComplexTableProps): ComplexTableReturn {
  const hasLatestEvents = computed(() => {
    const events = props.data.latestEvents
    if (!events) return false

    return (
             (events.announcements?.length || 0) +
             (events.reports?.length || 0) +
             (events.dividends?.length || 0) +
             (events.specials?.length || 0)
           ) > 0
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

  const isNumeric = (value: any) => {
    return !isNaN(value) && value !== ''
  }

  const classifyNumeric = (value: number) => {
    if (value > 0) return 'num-up'
    if (value < 0) return 'num-down'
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