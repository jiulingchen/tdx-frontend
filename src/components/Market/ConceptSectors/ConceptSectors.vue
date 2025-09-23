<template>
  <div class="concept-sectors-container">
    <!-- 概念板块卡片 -->
    <el-card 
      v-if="hasAnyData" 
      class="concept-sectors-card"
      :class="{ 'has-data': hasAnyData }"
    >
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Management /></el-icon>
            <div class="header-content">
              <h3 class="header-title">概念板块</h3>
              <span class="header-subtitle">{{ date }} {{ source }}</span>
            </div>
          </div>
          <div class="header-right">
            <el-tag 
              :type="getImportanceTagType(importance)"
              size="small"
              effect="dark"
            >
              {{ getImportanceText(importance) }}
            </el-tag>
          </div>
        </div>
      </template>
      
      <div class="card-content">
        <div class="concept-sections">
          <!-- 概念列表视图 -->
          <div class="concept-section">
            <div class="section-header">
              <el-icon class="section-icon"><DataAnalysis /></el-icon>
              <h4 class="section-title">概念列表</h4>
            </div>
            <div class="section-content">
              <div class="concept-list">
                <div 
                  v-for="(item, index) in tableData.items" 
                  :key="index"
                  class="concept-item"
                >
                  <div class="concept-item-header">
                    <div class="concept-name-section">
                      <span class="concept-name">{{ item.name }}</span>
                      <el-tag 
                        v-if="item.code" 
                        size="small" 
                        type="info" 
                        class="concept-code"
                      >
                        {{ item.code }}
                      </el-tag>
                      <el-tag 
                        v-if="item.importance" 
                        :type="getImportanceType(item.importance)" 
                        size="small" 
                        class="concept-importance"
                      >
                        {{ getImportanceText(item.importance) }}
                      </el-tag>
                    </div>
                    <div class="concept-category" v-if="item.category">
                      {{ item.category }}
                    </div>
                  </div>
                  <div class="concept-description">
                    <pre class="description-content">{{ item.description }}</pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 概念板块摘要信息 -->
          <div class="concept-section" v-if="summaryData && summaryData.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><DataAnalysis /></el-icon>
              <h4 class="section-title">数据摘要</h4>
            </div>
            <div class="section-content">
              <div class="summary-grid">
                <div 
                  v-for="(item, index) in summaryData" 
                  :key="index"
                  class="summary-item"
                >
                  <span class="summary-label">{{ item.label }}</span>
                  <span 
                    class="summary-value"
                    :class="getSummaryValueClass(item.type)"
                  >
                    {{ item.value }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 热门概念 -->
          <div class="concept-section" v-if="hotConcepts && hotConcepts.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><Star /></el-icon>
              <h4 class="section-title">热门概念</h4>
            </div>
            <div class="section-content">
              <div class="hot-concepts">
                <el-tag 
                  v-for="(concept, index) in hotConcepts" 
                  :key="index"
                  :type="getConceptType(concept.type)"
                  size="large"
                  class="concept-tag"
                >
                  {{ concept.name }}
                  <span v-if="concept.change" class="concept-change">{{ concept.change }}</span>
                </el-tag>
              </div>
            </div>
          </div>

          <!-- 趋势分析 -->
          <div class="concept-section" v-if="trendData && trendData.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><TrendCharts /></el-icon>
              <h4 class="section-title">趋势分析</h4>
            </div>
            <div class="section-content">
              <div class="trend-analysis">
                <div 
                  v-for="(item, index) in trendData" 
                  :key="index"
                  class="trend-item"
                >
                  <span class="trend-label">{{ item.label }}</span>
                  <div class="trend-bar">
                    <div 
                      class="trend-fill"
                      :class="getTrendClass(item.value)"
                      :style="{ width: item.value + '%' }"
                    ></div>
                  </div>
                  <span class="trend-value">{{ item.value }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { PriceTag, TrendCharts, DataAnalysis, Star, Document, View, List, Management, Download } from '@element-plus/icons-vue'
import { parseConceptTable, type ConceptTableData } from '@/modules/market/conceptSectorsTableParser'

// 环境变量
const isDev = import.meta.env.DEV

interface ConceptData {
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

interface Props {
  data?: ConceptData
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

const props = withDefaults(defineProps<Props>(), {
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

// 状态管理
const isOriginalOpen = ref(false)
const isTableView = ref(false)

// 计算属性
const conceptData = computed(() => props.data?.rows || [])
const tableHeaders = computed(() => props.data?.headers || [])
const summaryData = computed(() => props.data?.summary || [])
const hotConcepts = computed(() => props.data?.hotConcepts || [])
const trendData = computed(() => props.data?.trends || [])

// 解析表格数据
const tableData = computed((): ConceptTableData | null => {
  console.log('ConceptSectors: tableData 计算开始:', {
    originalContent: props.originalContent,
    data: props.data,
    hasRawContent: !!props.data?.rawContent
  })
  
  // 如果有原始内容，尝试解析
  if (props.originalContent && props.originalContent.trim()) {
    console.log('ConceptSectors: 尝试解析 originalContent:', props.originalContent.substring(0, 100) + '...')
    const parsed = parseConceptTable(props.originalContent)
    if (parsed && parsed.items && parsed.items.length > 0) {
      console.log('ConceptSectors: 从原始内容解析成功:', parsed)
      return parsed
    } else {
      console.log('ConceptSectors: 原始内容解析失败，尝试其他方式')
    }
  }
  
  // 如果有 rawContent，尝试解析
  if (props.data?.rawContent && props.data.rawContent.trim()) {
    console.log('ConceptSectors: 尝试解析 rawContent:', props.data.rawContent.substring(0, 100) + '...')
    const parsed = parseConceptTable(props.data.rawContent)
    if (parsed && parsed.items && parsed.items.length > 0) {
      console.log('ConceptSectors: 从 rawContent 解析成功:', parsed)
      return parsed
    } else {
      console.log('ConceptSectors: rawContent 解析失败')
    }
  }
  
  // 如果有表格数据，转换为新格式
  if (conceptData.value.length > 0 && tableHeaders.value.length > 0) {
    console.log('ConceptSectors: 使用表格数据:', conceptData.value)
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
    
    const result = {
      items,
      total: items.length,
      categories: Array.from(new Set(items.map(item => item.category).filter(Boolean)))
    }
    console.log('ConceptSectors: 表格数据转换结果:', result)
    return result
  }
  
  console.log('ConceptSectors: 没有找到有效数据')
  return null
})

const hasAnyData = computed(() => {
  const hasTableData = tableData.value && tableData.value.items && tableData.value.items.length > 0
  const hasSummaryData = summaryData.value && summaryData.value.length > 0
  const hasHotConcepts = hotConcepts.value && hotConcepts.value.length > 0
  const hasTrendData = trendData.value && trendData.value.length > 0
  const hasOriginalContent = props.originalContent && props.originalContent.trim()
  const hasRawContent = props.data?.rawContent && props.data.rawContent.trim()
  
  const result = hasTableData || hasSummaryData || hasHotConcepts || hasTrendData || hasOriginalContent || hasRawContent
  
  console.log('ConceptSectors: hasAnyData 检查:', {
    hasTableData,
    hasSummaryData,
    hasHotConcepts,
    hasTrendData,
    hasOriginalContent,
    hasRawContent,
    result,
    tableData: tableData.value,
    originalContent: props.originalContent,
    rawContent: props.data?.rawContent
  })
  
  return result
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

// 格式化日期
const formatDate = (date: string) => {
  if (!date) return ''
  try {
    return new Date(date).toLocaleDateString('zh-CN')
  } catch {
    return date
  }
}

// 切换原始内容显示
const toggleOriginal = () => {
  isOriginalOpen.value = !isOriginalOpen.value
}

// 切换表格视图
const toggleTableView = () => {
  isTableView.value = !isTableView.value
}

// 导出数据 - 已移除按钮，保留函数以防将来需要
const handleExport = () => {
  // TODO: 实现导出功能
}

// 解析原始内容
const handleParseOriginal = () => {
  console.log('ConceptSectors: 尝试解析原始内容:', props.originalContent)
  // TODO: 实现解析功能
}

// 生命周期
onMounted(() => {
  console.log('概念板块组件已挂载', {
    originalContent: props.originalContent,
    data: props.data,
    tableData: tableData.value
  })
})

onUnmounted(() => {
  console.log('概念板块组件已卸载')
})
</script>

<style scoped src="../../../assets/styles/market/ConceptSectors.css"></style>