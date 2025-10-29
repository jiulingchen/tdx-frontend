import { computed, ref } from 'vue'
import { type ConceptTableData, parseConceptTable } from '@/modules/market/conceptSectorsTableParser'

export interface ConceptData {
  headers?: string[]
  rows?: any[][]
  summary?: Array<{
    label: string
    value: string
    type?: 'positive' | 'negative' | 'neutral'
  }>
  hotConcepts?: Array<{
    name: string
    change?: string
    type?: 'hot' | 'rising' | 'falling' | 'stable'
  }>
  trends?: Array<{
    concept: string
    change: string
    details: string[]
  }>
  rawContent?: string
}

export interface ConceptSectorsProps {
  data?: ConceptData
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

export function useConceptSectors(props: ConceptSectorsProps) {
  // 状态管理
  const isOriginalOpen = ref(false)
  const isTableView = ref(false)

  // 计算属性
  const conceptData = computed(() => props.data?.rows || [])
  const tableHeaders = computed(() => props.data?.headers || [])
  const summaryData = computed(() => props.data?.summary || [])
  const hotConcepts = computed(() => props.data?.hotConcepts || [])
  
  // 将 trends 转换为趋势条所需格式
  const trendData = computed((): Array<{ label: string; value: number }> => {
    const trends = props.data?.trends || []
    return trends.map(trend => {
      // 从 change 字符串中提取百分比数值
      const changeMatch = trend.change.match(/(-?\d+\.?\d*)%?/)
      const value = changeMatch && changeMatch[1] ? parseFloat(changeMatch[1]) : 0
      
      return {
        label: trend.concept,
        value: Math.abs(value) // 取绝对值用于显示
      }
    })
  })

  // 解析表格数据
  const tableData = computed((): ConceptTableData | null => {
    // 如果有原始内容，尝试解析
    if (props.originalContent && props.originalContent.trim()) {
      const parsed = parseConceptTable(props.originalContent)
      if (parsed && parsed.items && parsed.items.length > 0) {
        return parsed
      }
    }

    // 如果有 rawContent，尝试解析
    if (props.data?.rawContent && props.data.rawContent.trim()) {
      const parsed = parseConceptTable(props.data.rawContent)
      if (parsed && parsed.items && parsed.items.length > 0) {
        return parsed
      }
    }

    // 如果有表格数据，转换为新格式
    if (conceptData.value.length > 0 && tableHeaders.value.length > 0) {
      const items = conceptData.value.map(row => {
        const name = row[0] || ''
        const description = row[1] || ''

        // 提取概念代码
        const codeMatch = name.match(/\(([^)]+)\)/)
        const code = codeMatch ? codeMatch[1] : undefined
        const cleanName = name.replace(/\([^)]+\)/, '').trim()

        return {
          name: cleanName,
          code,
          description,
          importance: getImportanceFromDescription(description),
          category: getCategoryFromDescription(description)
        }
      })

      return {
        items,
        total: items.length,
        categories: Array.from(new Set(items.map(item => item.category).filter(Boolean)))
      }
    }

    return null
  })

  const hasAnyData = computed(() => {
    const hasTableData = tableData.value && tableData.value.items && tableData.value.items.length > 0
    const hasSummaryData = summaryData.value && summaryData.value.length > 0
    const hasHotConcepts = hotConcepts.value && hotConcepts.value.length > 0
    const hasTrendData = trendData.value && trendData.value.length > 0
    const hasOriginalContent = props.originalContent && props.originalContent.trim()
    const hasRawContent = props.data?.rawContent && props.data.rawContent.trim()

    return hasTableData || hasSummaryData || hasHotConcepts || hasTrendData || hasOriginalContent || hasRawContent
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

  const getImportanceTagType = (importance: string) => {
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

  // 从描述中提取重要性
  const getImportanceFromDescription = (description: string): 'high' | 'medium' | 'low' => {
    const highKeywords = ['重要', '核心', '关键', '主要', '首批', '领先']
    const lowKeywords = ['一般', '普通', '次要', '辅助']

    const desc = description.toLowerCase()

    if (highKeywords.some(keyword => desc.includes(keyword))) {
      return 'high'
    }

    if (lowKeywords.some(keyword => desc.includes(keyword))) {
      return 'low'
    }

    return 'medium'
  }

  // 从描述中提取分类
  const getCategoryFromDescription = (description: string): string => {
    const categoryMap: Record<string, string> = {
      '金融': '金融科技',
      '支付': '金融科技',
      '银行': '金融科技',
      '证券': '金融科技',
      '持股': '机构持股',
      '基金': '机构持股',
      '投资': '机构持股',
      '科技': '科技创新',
      '技术': '科技创新',
      '创新': '科技创新',
      '新能源': '新能源',
      '环保': '环保',
      '医疗': '医疗健康',
      '医药': '医疗健康',
      '健康': '医疗健康',
      '消费': '消费',
      '零售': '消费',
      '制造': '制造业',
      '工业': '制造业',
      '汽车': '制造业',
      '房地产': '房地产',
      '建筑': '房地产',
      '教育': '教育',
      '文化': '文化传媒',
      '传媒': '文化传媒',
      '娱乐': '文化传媒'
    }

    for (const [keyword, category] of Object.entries(categoryMap)) {
      if (description.includes(keyword)) {
        return category
      }
    }

    return '其他'
  }

  // 摘要值样式
  const getSummaryValueClass = (type?: string) => {
    const map: Record<string, string> = {
      positive: 'summary-positive',
      negative: 'summary-negative',
      neutral: 'summary-neutral'
    }
    return map[type || 'neutral'] || 'summary-neutral'
  }

  // 概念类型样式
  const getConceptType = (type?: string) => {
    const map: Record<string, string> = {
      hot: 'danger',
      rising: 'success',
      falling: 'warning',
      stable: 'info'
    }
    return map[type || 'stable'] || 'info'
  }

  // 趋势条样式
  const getTrendClass = (value: number) => {
    if (value >= 75) return 'trend-positive'
    if (value <= 25) return 'trend-negative'
    return 'trend-neutral'
  }

  return {
    // 状态
    isOriginalOpen,
    isTableView,

    // 计算属性
    conceptData,
    tableHeaders,
    summaryData,
    hotConcepts,
    trendData,
    tableData,
    hasAnyData,

    // 方法
    getImportanceType,
    getImportanceTagType,
    getImportanceText,
    getImportanceFromDescription,
    getCategoryFromDescription,
    getSummaryValueClass,
    getConceptType,
    getTrendClass
  }
}