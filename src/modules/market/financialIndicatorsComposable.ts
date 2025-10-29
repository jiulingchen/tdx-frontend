import { computed } from 'vue'
import type { FinancialIndicators } from '@/modules/market/utils/financialDataParser'

export interface FinancialIndicatorsProps {
  loading?: boolean
  indicators?: FinancialIndicators
}

export function useFinancialIndicators(props: FinancialIndicatorsProps) {
  const hasIndicators = computed(() => {
    return props.indicators && (
      (props.indicators.mainIndicators && props.indicators.mainIndicators.length > 0) ||
      (props.indicators.solvencyIndicators && props.indicators.solvencyIndicators.length > 0) ||
      (props.indicators.operationalIndicators && props.indicators.operationalIndicators.length > 0) ||
      (props.indicators.profitabilityIndicators && props.indicators.profitabilityIndicators.length > 0) ||
      (props.indicators.growthIndicators && props.indicators.growthIndicators.length > 0)
    )
  })

  // 判断是否为年度数据（12月31日）
  const isAnnualDate = (date: string): boolean => {
    return date.includes('-12-31')
  }

  // 判断是否为季度数据（非12月31日）
  const isQuarterlyDate = (date: string): boolean => {
    return !date.includes('-12-31')
  }

  // 获取年度数据
  const getAnnualData = (indicators: any[]) => {
    if (!indicators || indicators.length === 0) return []
    
    return indicators.map(indicator => {
      const annualValues: Record<string, any> = {}
      Object.keys(indicator.values).forEach(date => {
        if (isAnnualDate(date)) {
          annualValues[date] = indicator.values[date]
        }
      })
      return {
        ...indicator,
        values: annualValues
      }
    }).filter(item => Object.keys(item.values).length > 0)
  }

  // 获取季度数据
  const getQuarterlyData = (indicators: any[]) => {
    if (!indicators || indicators.length === 0) return []
    
    return indicators.map(indicator => {
      const quarterlyValues: Record<string, any> = {}
      Object.keys(indicator.values).forEach(date => {
        if (isQuarterlyDate(date)) {
          quarterlyValues[date] = indicator.values[date]
        }
      })
      return {
        ...indicator,
        values: quarterlyValues
      }
    }).filter(item => Object.keys(item.values).length > 0)
  }

  // 获取年度日期列
  const getAnnualDates = (indicators: any[]) => {
    if (!indicators || indicators.length === 0) return []
    
    const allDates = new Set<string>()
    indicators.forEach(item => {
      Object.keys(item.values).forEach(date => {
        if (isAnnualDate(date)) {
          allDates.add(date)
        }
      })
    })
    return Array.from(allDates).sort((a, b) => b.localeCompare(a))
  }

  // 获取季度日期列
  const getQuarterlyDates = (indicators: any[]) => {
    if (!indicators || indicators.length === 0) return []
    
    const allDates = new Set<string>()
    indicators.forEach(item => {
      Object.keys(item.values).forEach(date => {
        if (isQuarterlyDate(date)) {
          allDates.add(date)
        }
      })
    })
    return Array.from(allDates).sort((a, b) => b.localeCompare(a))
  }

  // 格式化日期显示
  const formatDateDisplay = (date: string) => {
    const parts = date.split('-')
    const year = parts[0] || ''
    const month = parseInt(parts[1] || '0', 10)
    const day = parseInt(parts[2] || '0', 10)
    return `${year}/${month}/${day}`
  }

  // 获取季度
  const getDateQuarter = (date: string) => {
    const parts = date.split('-')
    const month = parseInt(parts[1] || '0', 10)
    if (month <= 3) return 'Q1'
    if (month <= 6) return 'Q2'
    if (month <= 9) return 'Q3'
    return 'Q4'
  }

  // 获取数值样式类
  const getValueClass = (value: number | string) => {
    const numValue = typeof value === 'number' ? value : parseFloat(value as string)
    if (numValue > 0) return 'positive'
    if (numValue < 0) return 'negative'
    return 'neutral'
  }

  // 获取变化样式类
  const getChangeClass = (change: number) => {
    if (change > 0) return 'change-positive'
    if (change < 0) return 'change-negative'
    return 'change-neutral'
  }

  // 格式化数值
  const formatNumber = (value: number | string): string => {
    if (typeof value === 'number') {
      if (value === 0) return '0'
      if (Math.abs(value) >= 100000000) {
        return (value / 100000000).toFixed(2)
      } else if (Math.abs(value) >= 10000) {
        return (value / 10000).toFixed(2)
      } else if (value % 1 !== 0) {
        return value.toFixed(2)
      }
      return value.toString()
    }
    return value
  }

  // 格式化变化率
  const formatChange = (change: number): string => {
    const sign = change > 0 ? '+' : ''
    if (change % 1 !== 0) {
      return sign + change.toFixed(2) + '%'
    }
    return sign + change.toString() + '%'
  }

  return {
    hasIndicators,
    isAnnualDate,
    isQuarterlyDate,
    getAnnualData,
    getQuarterlyData,
    getAnnualDates,
    getQuarterlyDates,
    formatDateDisplay,
    getDateQuarter,
    getValueClass,
    getChangeClass,
    formatNumber,
    formatChange
  }
}
