import { ref, computed, watch } from 'vue'
import { parseRiskWarning } from '@/modules/market/riskWarningParser'

export function useRiskWarning(props) {
  // 添加调试日志
  console.log('useRiskWarning 接收的 props:', props)
  
  // 状态管理 - 已移除与原始内容相关的状态

  // 计算属性
  const parsedData = computed(() => {
    // 如果有传入的data且包含内容，直接使用
    if (props.data && Object.keys(props.data).length > 0) {
      console.log('使用传入的 props.data:', props.data)
      // 检查props.data是否已经包含了正确的风险分类和提醒
      if (props.data.categories && props.data.categories.length > 0) {
        return props.data
      }
      
      // 如果props.data没有正确的分类，尝试从content或rawContent中解析
      const contentToParse = props.data.rawContent || props.data.content
      if (contentToParse) {
        const parsed = parseRiskWarning(contentToParse)
        console.log('从props.data内容解析结果:', parsed)
        return parsed
      }
    }

    // 如果都没有可用数据，返回null
    console.log('没有可用的数据进行解析')
    return null
  })
  
  const riskContent = computed(() => {
    const content = parsedData.value?.content || props.data?.content
    console.log('riskContent:', content)
    return content
  })
  
  const riskCategories = computed(() => {
    const categories = parsedData.value?.categories || props.data?.categories || []
    console.log('riskCategories:', categories)
    return categories
  })
  
  const riskIndicators = computed(() => {
    const indicators = parsedData.value?.indicators?.rows || props.data?.indicators?.rows || []
    console.log('riskIndicators:', indicators)
    return indicators
  })
  
  const indicatorHeaders = computed(() => {
    const headers = parsedData.value?.indicators?.headers || props.data?.indicators?.headers || []
    console.log('indicatorHeaders:', headers)
    return headers
  })
  
  const riskSummary = computed(() => {
    const summary = parsedData.value?.summary || props.data?.summary || []
    console.log('riskSummary:', summary)
    return summary
  })
  
  const riskReminders = computed(() => {
    const reminders = parsedData.value?.reminders || props.data?.reminders || []
    console.log('riskReminders:', reminders)
    return reminders
  })

  const hasAnyData = computed(() => {
    const hasData = riskContent.value ||
           (riskCategories.value && riskCategories.value.length > 0) ||
           (riskIndicators.value && riskIndicators.value.length > 0) ||
           (riskSummary.value && riskSummary.value.length > 0) ||
           (riskReminders.value && riskReminders.value.length > 0)
    console.log('hasAnyData:', hasData, {
      riskContent: riskContent.value,
      riskCategories: riskCategories.value?.length,
      riskIndicators: riskIndicators.value?.length,
      riskSummary: riskSummary.value?.length,
      riskReminders: riskReminders.value?.length
    })
    return hasData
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
    const map = {
      'financial': '',
      'operational': 'success',
      'market': 'warning',
      'regulatory': 'danger',
      'other': 'info'
    }
    return map[type] || 'danger'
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

  // 原文折叠功能已移除

  return {
    // 响应式数据 - 已移除 isOriginalOpen
    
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