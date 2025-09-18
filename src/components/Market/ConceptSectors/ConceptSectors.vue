<template>
  <el-card class="concept-sectors-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><PriceTag /></el-icon>
          <div class="header-content">
            <h3 class="header-title">概念板块</h3>
            <span class="header-subtitle">市场概念热点</span>
          </div>
        </div>
        <div class="header-right">
          <el-tag 
            v-if="importance" 
            :type="getImportanceType(importance)" 
            size="small" 
            class="importance-tag"
          >
            {{ getImportanceText(importance) }}
          </el-tag>
          <el-tag 
            v-if="date" 
            type="info" 
            size="small" 
            class="date-tag"
          >
            {{ formatDate(date) }}
          </el-tag>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <div class="concept-sections">
        <!-- 概念板块表格 -->
        <div class="concept-section" v-if="conceptData && conceptData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">概念板块数据</h4>
          </div>
          <div class="section-content">
            <div class="table-wrapper">
              <table class="concepts-table">
                <thead>
                  <tr>
                    <th v-for="(header, i) in tableHeaders" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, r) in conceptData" :key="r">
                    <td v-for="(cell, c) in row" :key="c" :class="[ 
                      c === 0 ? 'kcol' : '', 
                      isNumeric(cell) ? classifyNumeric(cell) : '',
                      getCellClass(c, cell)
                    ]">
                      {{ row[c] || cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 概念板块摘要信息 -->
        <div class="concept-section" v-if="summaryData && summaryData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><DataAnalysis /></el-icon>
            <h4 class="section-title">概念摘要</h4>
          </div>
          <div class="section-content">
            <div class="summary-grid">
              <div v-for="(item, i) in summaryData" :key="i" class="summary-item">
                <span class="summary-label">{{ item.label }}</span>
                <span class="summary-value" :class="getValueClass(item.value)">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 热门概念标签 -->
        <div class="concept-section" v-if="hotConcepts && hotConcepts.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><Star /></el-icon>
            <h4 class="section-title">热门概念</h4>
          </div>
          <div class="section-content">
            <div class="concept-tags">
              <el-tag 
                v-for="(concept, i) in hotConcepts" 
                :key="i"
                :type="getConceptTagType(concept.type)"
                size="small"
                class="concept-tag"
              >
                {{ concept.name }}
                <span v-if="concept.change" class="concept-change">{{ concept.change }}</span>
              </el-tag>
            </div>
          </div>
        </div>

        <!-- 概念板块趋势 -->
        <div class="concept-section" v-if="trendData && trendData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">概念趋势</h4>
          </div>
          <div class="section-content">
            <div class="trend-list">
              <div v-for="(trend, i) in trendData" :key="i" class="trend-item">
                <div class="trend-header">
                  <span class="trend-concept">{{ trend.concept }}</span>
                  <el-tag :type="getTrendType(trend.change)" size="small">{{ trend.change }}</el-tag>
                </div>
                <div class="trend-details">
                  <span v-for="(detail, d) in trend.details" :key="d" class="trend-detail">{{ detail }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 原文内容 -->
        <div class="concept-section" v-if="originalContent">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">原文内容</h4>
            <el-button 
              link 
              type="primary" 
              size="small" 
              @click="toggleOriginal"
              class="toggle-button"
            >
              {{ isOriginalOpen ? '收起' : '展开' }}
            </el-button>
          </div>
          <div v-if="isOriginalOpen" class="section-content">
            <div class="original-content">{{ originalContent }}</div>
          </div>
        </div>

        <!-- 无数据状态 -->
        <div class="empty-state" v-if="!hasAnyData && !originalContent">
          <div class="empty-content">
            <el-icon class="empty-icon"><PriceTag /></el-icon>
            <h4 class="empty-title">暂无概念板块数据</h4>
            <p class="empty-description">当前没有概念板块相关信息</p>
          </div>
        </div>
        
        <!-- 调试信息 -->
        <div class="debug-info" v-if="data && Object.keys(data).length > 0 && !hasAnyData && !originalContent">
          <h4>调试信息</h4>
          <pre>{{ JSON.stringify(data, null, 2) }}</pre>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { PriceTag, TrendCharts, DataAnalysis, Star, Document } from '@element-plus/icons-vue'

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

// 计算属性
const conceptData = computed(() => props.data?.rows || [])
const tableHeaders = computed(() => props.data?.headers || [])
const summaryData = computed(() => props.data?.summary || [])
const hotConcepts = computed(() => props.data?.hotConcepts || [])
const trendData = computed(() => props.data?.trends || [])

const hasAnyData = computed(() => {
  return conceptData.value.length > 0 || 
         summaryData.value.length > 0 || 
         hotConcepts.value.length > 0 ||
         trendData.value.length > 0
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
  if (colIndex > 0 && s.includes('上涨')) return 'cell-rising'
  if (colIndex > 0 && s.includes('下跌')) return 'cell-falling'
  if (colIndex > 0 && s.includes('热门')) return 'cell-hot'
  if (colIndex > 0 && s.includes('新兴')) return 'cell-emerging'
  return ''
}

// 摘要值样式
const getValueClass = (value: string) => {
  const s = String(value).trim()
  if (s.includes('上涨') || s.includes('热门') || /^\+/.test(s)) return 'value-positive'
  if (s.includes('下跌') || s.includes('降温') || /^\-/.test(s)) return 'value-negative'
  return 'value-neutral'
}

// 概念标签类型
const getConceptTagType = (type?: string) => {
  const map: Record<string, string> = {
    'hot': 'danger',
    'rising': 'success',
    'falling': 'warning',
    'stable': 'info'
  }
  return map[type || 'stable'] || 'info'
}

// 趋势类型
const getTrendType = (change: string) => {
  const s = String(change).trim()
  if (s.includes('上涨') || s.includes('热门') || /^\+/.test(s)) return 'success'
  if (s.includes('下跌') || s.includes('降温') || /^\-/.test(s)) return 'danger'
  return 'info'
}

// 原文折叠开关
const toggleOriginal = () => {
  isOriginalOpen.value = !isOriginalOpen.value
}
</script>

<style scoped>
.concept-sectors-card {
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
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #d97706;
  background: #fff7e6;
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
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

.importance-tag {
  font-weight: 500;
}

.date-tag {
  font-weight: 400;
}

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
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.concept-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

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
  color: #d97706;
  margin-right: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.toggle-button {
  font-size: 12px;
  padding: 4px 8px;
}

.section-content {
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

/* 表格样式 */
.table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.concepts-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: #ffffff;
}

.concepts-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #f8f9fa;
  color: #495057;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid #e4e7ed;
  border-right: 1px solid #e4e7ed;
  padding: 8px 12px;
  font-size: 13px;
}

.concepts-table thead th:first-child,
.concepts-table tbody td:first-child {
  position: sticky;
  left: 0;
  z-index: 4;
  background: #ffffff;
  box-shadow: 1px 0 0 0 #e4e7ed;
}

.concepts-table th:first-child,
.concepts-table td:first-child {
  width: 30%;
  min-width: 140px;
}

.concepts-table thead th:not(:first-child),
.concepts-table tbody td:not(:first-child) {
  width: calc(70% / 5);
}

.concepts-table tbody td {
  border-bottom: 1px solid #f0f2f5;
  border-right: 1px solid #f0f2f5;
  padding: 8px 12px;
  font-size: 13px;
}

.concepts-table tbody tr:nth-child(odd) {
  background: #fafbfc;
}

.concepts-table tbody tr:hover {
  background: #f5f7fa;
}

/* 单元格特殊样式 */
.cell-rising { color: #1a7f37; font-weight: 600; }
.cell-falling { color: #a61d24; font-weight: 600; }
.cell-hot { color: #d97706; font-weight: 600; }
.cell-emerging { color: #7c3aed; font-weight: 600; }

/* 摘要网格 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
}

.summary-label {
  font-size: 13px;
  color: #606266;
}

.summary-value {
  font-weight: 600;
  font-size: 13px;
}

.value-positive { color: #1a7f37; }
.value-negative { color: #a61d24; }
.value-neutral { color: #303133; }

/* 热门概念标签 */
.concept-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.concept-tag {
  position: relative;
  padding-right: 20px;
}

.concept-change {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 10px;
  font-weight: 600;
}

/* 趋势列表 */
.trend-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.trend-item {
  padding: 10px 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.trend-concept {
  font-weight: 600;
  color: #303133;
  font-size: 13px;
}

.trend-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.trend-detail {
  font-size: 12px;
  color: #606266;
  padding: 2px 6px;
  background: #f0f2f5;
  border-radius: 4px;
}

.original-content {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  padding: 16px;
  border-radius: 6px;
  white-space: pre-wrap;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.5;
  color: #495057;
  max-height: 300px;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* 通用样式 */
.kcol {
  font-weight: 600;
  color: #303133;
}

.num, .th-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.num-up {
  color: #1a7f37;
  font-weight: 700;
}

.num-down {
  color: #a61d24;
  font-weight: 700;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .header-right {
    align-self: flex-end;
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
  
  .section-content {
    font-size: 13px;
  }
  
  .original-content {
    font-size: 12px;
    padding: 12px;
  }
}
</style>
