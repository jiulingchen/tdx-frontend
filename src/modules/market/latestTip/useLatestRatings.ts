// LatestRatings 组件逻辑
import { computed, ComputedRef } from 'vue'

interface LatestRatingsData {
  [key: string]: any
}

interface LatestRatingsProps {
  data: LatestRatingsData
}

export interface LatestRatingsReturn {
  isNumeric: (value: any) => boolean
  classifyNumeric: (value: any) => string
  getRatingClass: (rating: string) => string
}

export function useLatestRatings(props: LatestRatingsProps): LatestRatingsReturn {
  const isNumeric = (value: any) => {
    if (value == null) return false
    const str = String(value).trim()
    return /^[-+]?[\d,]*\.?\d+(?:[eE][-+]?\d+)?(%|亿|万|元)?$/.test(str)
  }

  const classifyNumeric = (value: any) => {
    const str = String(value).trim()
    if (/^[-+]?\d*\.?\d+%?$/.test(str)) {
      const num = parseFloat(str)
      if (!isNaN(num)) {
        if (num > 0) return 'num-up'
        if (num < 0) return 'num-down'
      }
    }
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
    isNumeric,
    classifyNumeric,
    getRatingClass
  }
}