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
import {computed, onMounted, onUnmounted, ref} from 'vue'
import {DataAnalysis, Management, Star, TrendCharts} from '@element-plus/icons-vue'
import {type ConceptTableData, parseConceptTable} from '@/modules/market/conceptSectorsTableParser'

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

  // 如果有原始内容，尝试解析
  if (props.originalContent && props.originalContent.trim()) {
    const parsed = parseConceptTable(props.originalContent)
    if (parsed && parsed.items && parsed.items.length > 0) {
      return parsed
    } else {
    }
  }

  // 如果有 rawContent，尝试解析
  if (props.data?.rawContent && props.data.rawContent.trim()) {
    const parsed = parseConceptTable(props.data.rawContent)
    if (parsed && parsed.items && parsed.items.length > 0) {
      return parsed
    } else {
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

    const result = {
      items,
      total: items.length,
      categories: Array.from(new Set(items.map(item => item.category).filter(Boolean)))
    }
    return result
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

  const result = hasTableData || hasSummaryData || hasHotConcepts || hasTrendData || hasOriginalContent || hasRawContent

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

// 生命周期
onMounted(() => {
})

onUnmounted(() => {
})
</script>

<style scoped>
/* 概念板块组件样式 - 确保组件独立性 */
.concept-sectors-card {
  /* 组件根容器样式 */
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.concept-sectors-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* 卡片头部样式 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 20px;
  color: #909399;
  background: #f5f7fa;
  padding: 6px;
  border-radius: 4px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.importance-tag,
.date-tag {
  font-size: 12px;
  height: 22px;
  line-height: 20px;
  border-radius: 4px;
}

/* 卡片内容样式 */
.card-content {
  padding: 20px;
}

.concept-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.concept-section {
  background: #fafbfc;
  border-radius: 6px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.concept-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

/* 章节头部样式 */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #909399;
  margin-right: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

/* 概念列表样式 */
.concept-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.concept-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.concept-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.concept-name-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.concept-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.concept-code,
.concept-importance {
  font-size: 12px;
  height: 22px;
  line-height: 20px;
  border-radius: 4px;
  padding: 0 8px;
}

.concept-category {
  font-size: 12px;
  color: #909399;
}

.concept-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

.concept-description .description-content {
  margin: 0;
  white-space: pre-wrap;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 摘要网格样式 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.summary-label {
  font-size: 13px;
  color: #606266;
}

.summary-value {
  font-weight: 600;
  font-size: 13px;
  color: #303133;
}

.summary-positive {
  color: #67c23a;
}

.summary-negative {
  color: #f56c6c;
}

.summary-neutral {
  color: #303133;
}

/* 热门概念标签样式 */
.hot-concepts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.concept-tag {
  position: relative;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  border: 1px solid #e4e7ed;
}

.concept-change {
  margin-left: 4px;
  font-size: 11px;
  font-weight: 600;
}

/* 趋势分析样式 */
.trend-analysis {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trend-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.trend-label {
  width: 100px;
  font-size: 13px;
  color: #606266;
}

.trend-bar {
  flex: 1;
  height: 6px;
  background: #e4e7ed;
  border-radius: 3px;
  overflow: hidden;
}

.trend-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}

.trend-positive {
  background: #67c23a;
}

.trend-negative {
  background: #f56c6c;
}

.trend-neutral {
  background: #409eff;
}

.trend-value {
  width: 40px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  text-align: right;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  background: #f5f7fa;
  border-radius: 4px;
  border: 1px dashed #e4e7ed;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 32px;
  color: #c0c4cc;
}

.empty-title {
  margin: 0;
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}

.empty-description {
  margin: 0;
  font-size: 14px;
  color: #909399;
  max-width: 280px;
  line-height: 1.5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .concept-sectors-card {
    border-radius: 6px;
    margin-bottom: 16px;
  }

  .card-header {
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .header-right {
    align-self: flex-end;
  }

  .header-title {
    font-size: 15px;
  }

  .header-subtitle {
    font-size: 11px;
  }

  .header-icon {
    padding: 5px;
    font-size: 18px;
  }

  .importance-tag,
  .date-tag {
    padding: 0 8px;
    font-size: 11px;
    height: 20px;
    line-height: 18px;
  }

  .card-content {
    padding: 16px;
  }

  .concept-sections {
    gap: 16px;
  }

  .concept-section {
    padding: 12px;
  }

  .section-title {
    font-size: 13px;
  }

  .concept-name-header {
    width: 150px;
    min-width: 150px;
  }

  .concept-name-cell,
  .concept-desc-cell {
    padding: 8px 12px;
  }

  .concept-name {
    font-size: 13px;
  }

  .concept-description {
    font-size: 12px;
  }

  .concept-item {
    padding: 12px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .summary-item {
    padding: 10px 12px;
  }

  .summary-label,
  .summary-value {
    font-size: 12px;
  }

  .hot-concepts {
    gap: 6px;
  }

  .concept-tag {
    padding: 5px 10px;
    font-size: 12px;
  }

  .trend-analysis {
    gap: 10px;
  }

  .trend-item {
    gap: 10px;
  }

  .trend-label {
    width: 80px;
    font-size: 12px;
  }

  .trend-value {
    font-size: 12px;
    width: 35px;
  }

  .empty-state {
    padding: 30px 16px;
  }

  .empty-title {
    font-size: 15px;
  }

  .empty-description {
    font-size: 13px;
  }
}
</style>
