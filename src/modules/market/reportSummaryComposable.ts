import { computed } from 'vue'
import type { ReportSummary } from '@/modules/market/utils/financialDataParser'

export interface ReportSummaryProps {
  loading?: boolean
  summary?: ReportSummary
}

export function useReportSummary(props: ReportSummaryProps) {
  // 判断是否为年度数据（12月31日）
  const isAnnualDate = (date: string): boolean => {
    return date.includes('-12-31')
  }

  // 判断是否为季度数据（非12月31日）
  const isQuarterlyDate = (date: string): boolean => {
    return !date.includes('-12-31')
  }

  // 获取年度数据
  const getAnnualData = (data: any[]) => {
    if (!data || data.length === 0) return []
    
    return data.map(item => {
      const annualValues: Record<string, any> = {}
      Object.keys(item.values).forEach(date => {
        if (isAnnualDate(date)) {
          annualValues[date] = item.values[date]
        }
      })
      return {
        ...item,
        values: annualValues
      }
    }).filter(item => Object.keys(item.values).length > 0)
  }

  // 获取季度数据
  const getQuarterlyData = (data: any[]) => {
    if (!data || data.length === 0) return []
    
    return data.map(item => {
      const quarterlyValues: Record<string, any> = {}
      Object.keys(item.values).forEach(date => {
        if (isQuarterlyDate(date)) {
          quarterlyValues[date] = item.values[date]
        }
      })
      return {
        ...item,
        values: quarterlyValues
      }
    }).filter(item => Object.keys(item.values).length > 0)
  }

  // 获取年度日期列
  const getAnnualDates = (data: any[]) => {
    if (!data || data.length === 0) return []
    
    const allDates = new Set<string>()
    data.forEach(item => {
      Object.keys(item.values).forEach(date => {
        if (isAnnualDate(date)) {
          allDates.add(date)
        }
      })
    })
    return Array.from(allDates).sort((a, b) => b.localeCompare(a))
  }

  // 获取季度日期列
  const getQuarterlyDates = (data: any[]) => {
    if (!data || data.length === 0) return []
    
    const allDates = new Set<string>()
    data.forEach(item => {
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

  return {
    isAnnualDate,
    isQuarterlyDate,
    getAnnualData,
    getQuarterlyData,
    getAnnualDates,
    getQuarterlyDates,
    formatDateDisplay,
    getDateQuarter,
    getValueClass,
    formatNumber
  }
}
