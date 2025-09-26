import {computed} from 'vue'
import {parseInstitutionalHoldings} from '@/modules/market/institutionalHoldingsParser'

interface HoldingsData {
  headers?: string[]
  rows?: any[][]
  summary?: Array<{
    label: string
    value: string
    type?: 'positive' | 'negative' | 'neutral'
  }>
  trends?: Array<{
    period: string
    change: string
    details: string[]
  }>
  rawContent?: string
}

interface InstitutionalHoldingsProps {
  data?: HoldingsData | any
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

export const useInstitutionalHoldings = (props: InstitutionalHoldingsProps) => {
  // 计算属性
  const holdingsData = computed(() => {
    // 支持多种数据格式
    if (!props.data) {
      return []
    }

    // 如果是直接的数组格式
    if (Array.isArray(props.data) && props.data.length > 0) {
      return props.data
    }

    // 如果是包含rows属性的对象格式
    if (props.data.rows) {
      return props.data.rows
    }

    // 如果有原始内容，尝试解析
    if (props.data.rawContent) {
      const parsed = parseInstitutionalHoldings(props.data.rawContent)
      if (parsed && (parsed.rows?.length || parsed.headers?.length)) {
        return parsed.rows || []
      }
    }

    // 默认返回空数组
    return []
  })

  const tableHeaders = computed(() => {
    // 支持多种数据格式
    if (!props.data) {
      return []
    }

    // 如果是包含headers属性的对象格式
    if (props.data.headers) {
      return props.data.headers
    }

    // 如果有原始内容，尝试解析
    if (props.data.rawContent) {
      const parsed = parseInstitutionalHoldings(props.data.rawContent)
      if (parsed && parsed.headers?.length) {
        return parsed.headers
      }
    }

    // 默认返回空数组
    return []
  })

  const summaryData = computed(() => {
    // 支持多种数据格式
    if (!props.data) {
      return []
    }

    // 如果是包含summary属性的对象格式
    if (props.data.summary) {
      return props.data.summary
    }

    // 如果有原始内容，尝试解析
    if (props.data.rawContent) {
      const parsed = parseInstitutionalHoldings(props.data.rawContent)
      if (parsed && parsed.summary?.length) {
        return parsed.summary
      }
    }

    // 默认返回空数组
    return []
  })

  const trendData = computed(() => {
    // 支持多种数据格式
    if (!props.data) {
      return []
    }

    // 如果是包含trends属性的对象格式
    if (props.data.trends) {
      return props.data.trends
    }

    // 如果有原始内容，尝试解析
    if (props.data.rawContent) {
      const parsed = parseInstitutionalHoldings(props.data.rawContent)
      if (parsed && parsed.trends?.length) {
        return parsed.trends
      }
    }

    // 默认返回空数组
    return []
  })

  const hasAnyData = computed(() => {
    return (holdingsData.value && holdingsData.value.length > 0) ||
           (summaryData.value && summaryData.value.length > 0) ||
           (trendData.value && trendData.value.length > 0)
  })

  // 重要性展示辅助
  const getImportanceType = (importance: string) => {
    const map: Record<string, string> = {
      high: 'danger',
      medium: 'warning',
      low: 'info'
    }
    return map[importance] || 'info'
  }

  const getImportanceText = (importance: string) => {
    const map: Record<string, string> = {
      high: '高优先级',
      medium: '中优先级',
      low: '低优先级'
    }
    return map[importance] || '中优先级'
  }

  // 日期格式化
  const formatDate = (d: any) => {
    if (!d) return ''

    try {
      const date = new Date(d)
      if (isNaN(date.getTime())) return String(d)

      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    } catch (e) {
      return String(d)
    }
  }

  // 数值分类
  const isNumeric = (val: unknown) => {
    if (val == null) return false
    const s = String(val).trim()
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|股)?$/.test(s)
  }

  const classifyNumeric = (val: unknown) => {
    const s = String(val).trim()
    if (/^\-/.test(s)) return 'num num-down'
    if (/^\+/.test(s)) return 'num num-up'
    return 'num'
  }

  // 单元格样式分类
  const getCellClass = (colIndex: number, cell: any) => {
    const s = String(cell).trim()
    if (colIndex > 0 && s.includes('增加')) return 'cell-increase'
    if (colIndex > 0 && s.includes('减少')) return 'cell-decrease'
    if (colIndex > 0 && s.includes('新进')) return 'cell-new'
    if (colIndex > 0 && s.includes('退出')) return 'cell-exit'
    return ''
  }

  // 摘要值样式
  const getValueClass = (value: string) => {
    const s = String(value).trim()
    if (s.includes('增加') || s.includes('上升') || /^\+/.test(s)) return 'value-positive'
    if (s.includes('减少') || s.includes('下降') || /^\-/.test(s)) return 'value-negative'
    return 'value-neutral'
  }

  // 趋势类型
  const getTrendType = (change: string) => {
    const s = String(change).trim()
    if (s.includes('增加') || s.includes('上升') || /^\+/.test(s)) return 'success'
    if (s.includes('减少') || s.includes('下降') || /^\-/.test(s)) return 'danger'
    return 'info'
  }

  // 格式化单元格数据
  const formatCellData = (cell: any) => {
    if (cell == null) return ''

    // 如果是数字类型，进行格式化
    if (isNumeric(cell)) {
      const s = String(cell).trim()
      // 处理带单位的数值
      if (s.includes('亿') || s.includes('万') || s.includes('%')) {
        return s
      }

      // 处理纯数字
      const num = parseFloat(s.replace(/[^\d.-]/g, ''))
      if (isNaN(num)) return s

      // 添加千位分隔符
      if (Number.isInteger(num)) {
        return num.toLocaleString()
      } else {
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })
      }
    }

    return cell
  }

  // 判断是否应该为单元格添加动画效果
  const shouldAnimateCell = (colIndex: number, cell: any) => {
    if (colIndex === 0) return false // 第一列不添加动画
    return isNumeric(cell) && (String(cell).includes('+') || String(cell).includes('-'))
  }

  return {
    // 数据
    holdingsData,
    tableHeaders,
    summaryData,
    trendData,
    hasAnyData,

    // 方法
    getImportanceType,
    getImportanceText,
    formatDate,
    isNumeric,
    classifyNumeric,
    getCellClass,
    getValueClass,
    getTrendType,
    formatCellData,
    shouldAnimateCell
  }
}

export { default as InstitutionalHoldings } from '@/components/Market/InstitutionalHoldings/InstitutionalHoldings.vue'
export type { default as InstitutionalHoldingsProps } from '@/components/Market/InstitutionalHoldings/InstitutionalHoldings.vue' 