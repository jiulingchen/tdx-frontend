<script setup lang="ts">
import { useRiskWarning } from '../scripts/RiskWarning'
import { Warning, List, TrendCharts, DataAnalysis, Bell } from '@element-plus/icons-vue'

interface RiskWarningProps {
  data?: object | null
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

const props = withDefaults(defineProps<RiskWarningProps>(), {
  data: null,
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

// 添加调试日志
console.log('RiskWarning 组件接收到的 props:', props)

const {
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
  getValueClass
} = useRiskWarning(props)

// 添加调试日志
console.log('RiskWarning 组件计算属性:', {
  parsedData: parsedData.value,
  riskContent: riskContent.value,
  riskCategories: riskCategories.value,
  riskReminders: riskReminders.value,
  hasAnyData: hasAnyData.value
})
</script>

<template>
  <div class="risk-warning-container">
    <!-- 风险预警卡片 -->
    <el-card
      v-if="hasAnyData"
      class="risk-warning-card"
      :class="{ 'has-data': hasAnyData }"
    >
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Warning /></el-icon>
            <div class="header-content">
              <h3 class="header-title">风险预警</h3>
              <span class="header-subtitle">{{ date }} {{ source }}</span>
            </div>
          </div>
          <div class="header-right">
            <el-tag
              :type="getImportanceType(importance)"
              size="small"
              effect="dark"
            >
              {{ getImportanceText(importance) }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="card-content">
        <div class="risk-sections">
          <!-- 风险分类 -->
          <div class="risk-section" v-if="riskCategories && riskCategories.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><List /></el-icon>
              <h4 class="section-title">风险分类</h4>
            </div>
            <div class="section-content">
              <div class="risk-categories">
                <div
                  v-for="(category, i) in riskCategories"
                  :key="i"
                  class="risk-category-item"
                  :class="`risk-level-${category.level}`"
                >
                  <div class="category-header">
                    <span class="category-icon">{{ getCategoryIcon(category.type) }}</span>
                    <span class="category-name">{{ category.name }}</span>
                    <el-tag :type="getRiskLevelType(category.level)" size="small">{{ category.level === 'high' ? '高风险' : category.level === 'medium' ? '中风险' : '低风险' }}</el-tag>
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
        </div>
      </div>
    </el-card>
    
    <el-card
      v-else
      class="risk-warning-card"
    >
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Warning /></el-icon>
            <div class="header-content">
              <h3 class="header-title">风险预警</h3>
            </div>
          </div>
          <div class="header-right">
            <el-tag
              :type="getImportanceType(importance)"
              size="small"
              effect="dark"
            >
              {{ getImportanceText(importance) }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="card-content">
        <div class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><Warning /></el-icon>
            <div>
              <h4 class="empty-title">暂无风险数据</h4>
              <p class="empty-description">当前未检测到相关风险信息，系统处于正常状态</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped src="../../../assets/styles/market/RiskWarning.css"></style>