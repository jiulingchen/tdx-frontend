import { ref, computed, watch } from 'vue'
import { parseRiskWarning } from '@/modules/market/riskWarningParser'

// 默认示例数据
const DEFAULT_EXAMPLE_DATA = "【4.风险提示】\r\n【监管问询】\r\n暂无数据\r\n\r\n【违规稽查】\r\n暂无数据\r\n\r\n【特别处理】\r\n暂无数据\r\n"

export function useRiskWarning(props) {
  // 状态管理
  const isOriginalOpen = ref(false)

  // 计算属性
  const parsedData = computed(() => {
    // 如果有传入的data且包含内容，直接使用
    if (props.data && Object.keys(props.data).length > 0) {
      return props.data
    }

    // 否则尝试解析原始内容
    if (props.originalContent) {
      return parseRiskWarning(props.originalContent)
    }

    // 如果都没有，使用默认示例数据
    return parseRiskWarning(DEFAULT_EXAMPLE_DATA)
  })

  const riskContent = computed(() => parsedData.value?.content || props.data?.content)
  const riskCategories = computed(() => parsedData.value?.categories || props.data?.categories || [])
  const riskIndicators = computed(() => parsedData.value?.indicators?.rows || props.data?.indicators?.rows || [])
  const indicatorHeaders = computed(() => parsedData.value?.indicators?.headers || props.data?.indicators?.headers || [])
  const riskSummary = computed(() => parsedData.value?.summary || props.data?.summary || [])
  const riskReminders = computed(() => parsedData.value?.reminders || props.data?.reminders || [])

  const hasAnyData = computed(() => {
    return riskContent.value ||
           riskCategories.value.length > 0 ||
           riskIndicators.value.length > 0 ||
           riskSummary.value.length > 0 ||
           riskReminders.value.length > 0
  })

  // 重要性展示辅助
  const getImportanceType = (importance) => {
    const map = {
      high: 'danger',
      medium: 'warning',
      low: 'info'
    }
    return map[importance] || 'danger'
  }

  const getImportanceText = (importance) => {
    const map = {
      high: '高优先级',
      medium: '中优先级',
      low: '低优先级'
    }
    return map[importance] || '高优先级'
  }

  // 日期格式化
  const formatDate = (d) => {
    try {
      const date = new Date(d)
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    } catch (e) {
      return String(d)
    }
  }

  // 风险分类图标
  const getCategoryIcon = (type) => {
    const map = {
      'financial': '💰',
      'operational': '⚙️',
      'market': '📈',
      'regulatory': '📋',
      'other': '⚠️'
    }
    return map[type] || '⚠️'
  }

  // 风险分类类型
  const getCategoryType = (type) => {
    return type || 'other'
  }

  // 风险等级类型
  const getRiskLevelType = (level) => {
    const map = {
      'high': 'danger',
      'medium': 'warning',
      'low': 'success'
    }
    return map[level] || 'danger'
  }

  // 提醒严重程度类型
  const getReminderType = (severity) => {
    const map = {
      'high': 'danger',
      'medium': 'warning',
      'low': 'success'
    }
    return map[severity] || 'danger'
  }

  // 数值分类
  const isNumeric = (val) => {
    if (val == null) return false
    const s = String(val).trim()
    return /^[-+]?\d[\d,]*(\.\d+)?(%|亿|万|股)?$/.test(s)
  }

  const classifyNumeric = (val) => {
    const s = String(val).trim()
    if (/^\-/.test(s)) return 'num num-down'
    if (/^\+/.test(s)) return 'num num-up'
    return 'num'
  }

  // 风险单元格样式分类
  const getRiskCellClass = (colIndex, cell) => {
    const s = String(cell).trim()
    if (colIndex > 0 && s.includes('高风险')) return 'cell-high-risk'
    if (colIndex > 0 && s.includes('中风险')) return 'cell-medium-risk'
    if (colIndex > 0 && s.includes('低风险')) return 'cell-low-risk'
    if (colIndex > 0 && s.includes('警告')) return 'cell-warning'
    if (colIndex > 0 && s.includes('注意')) return 'cell-attention'
    return ''
  }

  // 摘要值样式
  const getValueClass = (value, type) => {
    const s = String(value).trim()
    if (type === 'high' || s.includes('高风险') || s.includes('严重')) return 'value-high-risk'
    if (type === 'medium' || s.includes('中风险') || s.includes('警告')) return 'value-medium-risk'
    if (type === 'low' || s.includes('低风险') || s.includes('轻微')) return 'value-low-risk'
    return 'value-neutral'
  }

  // 原文折叠开关
  const toggleOriginal = () => {
    isOriginalOpen.value = !isOriginalOpen.value
  }

  return {
    // 响应式数据
    isOriginalOpen,
    
    // 计算属性
    parsedData,
    riskContent,
    riskCategories,
    riskIndicators,
    indicatorHeaders,
    riskSummary,
    riskReminders,
    hasAnyData,
    
    // 方法
    getImportanceType,
    getImportanceText,
    formatDate,
    getCategoryIcon,
    getCategoryType,
    getRiskLevelType,
    getReminderType,
    isNumeric,
    classifyNumeric,
    getRiskCellClass,
    getValueClass,
    toggleOriginal
  }
}