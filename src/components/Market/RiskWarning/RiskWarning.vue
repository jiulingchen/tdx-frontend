<template>
  <el-card class="risk-warning-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Warning /></el-icon>
          <div class="header-content">
            <h3 class="header-title">风险提示</h3>
            <span class="header-subtitle">投资风险警示</span>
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
      <div class="risk-sections">
        <!-- 风险内容展示 -->
        <div class="risk-section" v-if="riskContent">
          <div class="section-header">
            <el-icon class="section-icon"><Warning /></el-icon>
            <h4 class="section-title">风险内容</h4>
          </div>
          <div class="section-content">
            <div class="risk-content">{{ riskContent }}</div>
          </div>
        </div>

        <!-- 风险分类列表 -->
        <div class="risk-section" v-if="riskCategories && riskCategories.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><List /></el-icon>
            <h4 class="section-title">风险分类</h4>
          </div>
          <div class="section-content">
            <div class="risk-categories">
              <div v-for="(category, i) in riskCategories" :key="i" class="risk-category">
                <div class="category-header">
                  <span class="category-icon">{{ getCategoryIcon(category.type) }}</span>
                  <span class="category-name">{{ category.name }}</span>
                  <el-tag :type="getRiskLevelType(category.level)" size="small">{{ category.level }}</el-tag>
                </div>
                <div class="category-description">{{ category.description }}</div>
                <div v-if="category.details && category.details.length > 0" class="category-details">
                  <div v-for="(detail, d) in category.details" :key="d" class="detail-item">
                    <span class="detail-icon">•</span>
                    <span class="detail-text">{{ detail }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 风险指标表格 -->
        <div class="risk-section" v-if="riskIndicators && riskIndicators.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">风险指标</h4>
          </div>
          <div class="section-content">
            <div class="table-wrapper">
              <table class="risk-indicators-table">
                <thead>
                  <tr>
                    <th v-for="(header, i) in indicatorHeaders" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, r) in riskIndicators" :key="r">
                    <td v-for="(cell, c) in row" :key="c" :class="[ 
                      c === 0 ? 'kcol' : '', 
                      isNumeric(cell) ? classifyNumeric(cell) : '',
                      getRiskCellClass(c, cell)
                    ]">
                      {{ row[c] || cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 风险摘要信息 -->
        <div class="risk-section" v-if="riskSummary && riskSummary.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><DataAnalysis /></el-icon>
            <h4 class="section-title">风险摘要</h4>
          </div>
          <div class="section-content">
            <div class="summary-grid">
              <div v-for="(item, i) in riskSummary" :key="i" class="summary-item">
                <span class="summary-label">{{ item.label }}</span>
                <span class="summary-value" :class="getValueClass(item.value, item.type)">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 风险提醒事项 -->
        <div class="risk-section" v-if="riskReminders && riskReminders.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><Bell /></el-icon>
            <h4 class="section-title">风险提醒</h4>
          </div>
          <div class="section-content">
            <div class="reminders-list">
              <div v-for="(reminder, i) in riskReminders" :key="i" class="reminder-item">
                <div class="reminder-header">
                  <span class="reminder-icon">⚠️</span>
                  <span class="reminder-title">{{ reminder.title }}</span>
                  <el-tag :type="getReminderType(reminder.severity)" size="small">{{ reminder.severity }}</el-tag>
                </div>
                <div class="reminder-content">{{ reminder.content }}</div>
                <div v-if="reminder.actions && reminder.actions.length > 0" class="reminder-actions">
                  <span v-for="(action, a) in reminder.actions" :key="a" class="action-item">{{ action }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 原文内容 -->
        <div class="risk-section" v-if="originalContent">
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
            <el-icon class="empty-icon"><Warning /></el-icon>
            <h4 class="empty-title">暂无风险提示</h4>
            <p class="empty-description">当前没有风险提示信息</p>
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
import { Warning, List, TrendCharts, DataAnalysis, Bell, Document } from '@element-plus/icons-vue'

interface RiskData {
  content?: string
  categories?: Array<{
    name: string
    type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other'
    level: 'high' | 'medium' | 'low'
    description: string
    details?: string[]
  }>
  indicators?: {
    headers?: string[]
    rows?: any[][]
  }
  summary?: Array<{
    label: string
    value: string
    type?: 'high' | 'medium' | 'low' | 'neutral'
  }>
  reminders?: Array<{
    title: string
    content: string
    severity: 'high' | 'medium' | 'low'
    actions?: string[]
  }>
  rawContent?: string
}

interface Props {
  data?: RiskData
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
const riskContent = computed(() => props.data?.content)
const riskCategories = computed(() => props.data?.categories || [])
const riskIndicators = computed(() => props.data?.indicators?.rows || [])
const indicatorHeaders = computed(() => props.data?.indicators?.headers || [])
const riskSummary = computed(() => props.data?.summary || [])
const riskReminders = computed(() => props.data?.reminders || [])

const hasAnyData = computed(() => {
  return riskContent.value || 
         riskCategories.value.length > 0 || 
         riskIndicators.value.length > 0 ||
         riskSummary.value.length > 0 ||
         riskReminders.value.length > 0
})

// 重要性展示辅助
const getImportanceType = (importance: string) => {
  const map: Record<string, string> = { 
    high: 'danger', 
    medium: 'warning', 
    low: 'info' 
  }
  return map[importance] || 'danger'
}

const getImportanceText = (importance: string) => {
  const map: Record<string, string> = { 
    high: '高优先级', 
    medium: '中优先级', 
    low: '低优先级' 
  }
  return map[importance] || '高优先级'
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

// 风险分类图标
const getCategoryIcon = (type: string) => {
  const map: Record<string, string> = {
    'financial': '💰',
    'operational': '⚙️',
    'market': '📈',
    'regulatory': '📋',
    'other': '⚠️'
  }
  return map[type] || '⚠️'
}

// 风险等级类型
const getRiskLevelType = (level: string) => {
  const map: Record<string, string> = {
    'high': 'danger',
    'medium': 'warning',
    'low': 'success'
  }
  return map[level] || 'danger'
}

// 提醒严重程度类型
const getReminderType = (severity: string) => {
  const map: Record<string, string> = {
    'high': 'danger',
    'medium': 'warning',
    'low': 'info'
  }
  return map[severity] || 'danger'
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

// 风险单元格样式分类
const getRiskCellClass = (colIndex: number, cell: any) => {
  const s = String(cell).trim()
  if (colIndex > 0 && s.includes('高风险')) return 'cell-high-risk'
  if (colIndex > 0 && s.includes('中风险')) return 'cell-medium-risk'
  if (colIndex > 0 && s.includes('低风险')) return 'cell-low-risk'
  if (colIndex > 0 && s.includes('警告')) return 'cell-warning'
  if (colIndex > 0 && s.includes('注意')) return 'cell-attention'
  return ''
}

// 摘要值样式
const getValueClass = (value: string, type?: string) => {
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
</script>

<style scoped>
.risk-warning-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.risk-warning-card:hover {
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
  color: #f56c6c;
  background: #fef0f0;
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

.risk-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.risk-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.risk-section:hover {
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
  color: #f56c6c;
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

/* 风险内容 */
.risk-content {
  background: #fff1f0;
  border: 1px solid #ffa39e;
  border-left: 3px solid #f5222d;
  border-radius: 6px;
  padding: 16px;
  white-space: pre-wrap;
  line-height: 1.6;
  color: #a61d24;
  font-weight: 500;
}

/* 风险分类 */
.risk-categories {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.risk-category {
  padding: 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  border-left: 3px solid #f56c6c;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.category-icon {
  font-size: 16px;
}

.category-name {
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.category-description {
  color: #606266;
  line-height: 1.5;
  margin-bottom: 8px;
}

.category-details {
  margin-top: 8px;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 4px;
}

.detail-icon {
  color: #f56c6c;
  font-weight: bold;
  margin-top: 2px;
}

.detail-text {
  color: #606266;
  font-size: 13px;
  line-height: 1.4;
}

/* 表格样式 */
.table-wrapper {
  position: relative;
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
}

.risk-indicators-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  background: #ffffff;
}

.risk-indicators-table thead th {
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

.risk-indicators-table thead th:first-child,
.risk-indicators-table tbody td:first-child {
  position: sticky;
  left: 0;
  z-index: 4;
  background: #ffffff;
  box-shadow: 1px 0 0 0 #e4e7ed;
}

.risk-indicators-table th:first-child,
.risk-indicators-table td:first-child {
  width: 30%;
  min-width: 140px;
}

.risk-indicators-table thead th:not(:first-child),
.risk-indicators-table tbody td:not(:first-child) {
  width: calc(70% / 4);
}

.risk-indicators-table tbody td {
  border-bottom: 1px solid #f0f2f5;
  border-right: 1px solid #f0f2f5;
  padding: 8px 12px;
  font-size: 13px;
}

.risk-indicators-table tbody tr:nth-child(odd) {
  background: #fafbfc;
}

.risk-indicators-table tbody tr:hover {
  background: #f5f7fa;
}

/* 风险单元格特殊样式 */
.cell-high-risk { color: #a61d24; font-weight: 700; background: #fff1f0; }
.cell-medium-risk { color: #d97706; font-weight: 600; background: #fff7e6; }
.cell-low-risk { color: #1a7f37; font-weight: 600; background: #eefaf0; }
.cell-warning { color: #d97706; font-weight: 600; }
.cell-attention { color: #7c3aed; font-weight: 600; }

/* 风险摘要 */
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

.value-high-risk { color: #a61d24; }
.value-medium-risk { color: #d97706; }
.value-low-risk { color: #1a7f37; }
.value-neutral { color: #303133; }

/* 风险提醒 */
.reminders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reminder-item {
  padding: 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  border-left: 3px solid #f56c6c;
}

.reminder-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reminder-icon {
  font-size: 16px;
}

.reminder-title {
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.reminder-content {
  color: #606266;
  line-height: 1.5;
  margin-bottom: 8px;
}

.reminder-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.action-item {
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
  
  .risk-sections {
    gap: 16px;
  }
  
  .risk-section {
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
