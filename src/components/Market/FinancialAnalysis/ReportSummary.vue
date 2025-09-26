<template>
  <div class="report-summary-container">
    <div class="summary-header">
      <div class="header-content">
        <el-icon class="header-icon"><Document /></el-icon>
        <h3 class="header-title">报表摘要</h3>
        <span class="header-subtitle">Report Summary</span>
      </div>
    </div>

    <div class="summary-content">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="summary" class="summary-sections">
        <div class="report-date" v-if="summary.reportDate">
          <el-icon class="date-icon"><Calendar /></el-icon>
          <span class="date-text">报告日期: {{ summary.reportDate }}</span>
        </div>

        <!-- 资产负债表摘要 -->
        <div class="summary-section" v-if="summary.balanceSheet && summary.balanceSheet.length > 0">
          <div class="section-title">
            <el-icon class="title-icon"><ScaleToOriginal /></el-icon>
            <span>资产负债表摘要</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(summary.balanceSheet).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getAnnualDates(summary.balanceSheet)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(summary.balanceSheet)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(summary.balanceSheet)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(summary.balanceSheet).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getQuarterlyDates(summary.balanceSheet)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(summary.balanceSheet)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(summary.balanceSheet)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 利润表摘要 -->
        <div class="summary-section" v-if="summary.incomeStatement && summary.incomeStatement.length > 0">
          <div class="section-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>利润表摘要</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(summary.incomeStatement).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getAnnualDates(summary.incomeStatement)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(summary.incomeStatement)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(summary.incomeStatement)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(summary.incomeStatement).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getQuarterlyDates(summary.incomeStatement)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(summary.incomeStatement)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(summary.incomeStatement)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 现金流量表摘要 -->
        <div class="summary-section" v-if="summary.cashFlowStatement && summary.cashFlowStatement.length > 0">
          <div class="section-title">
            <el-icon class="title-icon"><Money /></el-icon>
            <span>现金流量表摘要</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(summary.cashFlowStatement).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getAnnualDates(summary.cashFlowStatement)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(summary.cashFlowStatement)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(summary.cashFlowStatement)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(summary.cashFlowStatement).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">科目</th>
                    <th v-for="date in getQuarterlyDates(summary.cashFlowStatement)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(summary.cashFlowStatement)" :key="item.name">
                    <td class="fixed-column subject-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(summary.cashFlowStatement)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <el-icon class="empty-icon"><Document /></el-icon>
        <p class="empty-text">暂无报表摘要数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Document, Calendar, ScaleToOriginal, TrendCharts, Money, Clock } from '@element-plus/icons-vue'
import type { ReportSummary } from '@/utils/financialDataParser'

const props = defineProps<{
  loading?: boolean
  summary?: ReportSummary
}>()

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
  const year = parts[0]
  const month = parseInt(parts[1], 10)
  const day = parseInt(parts[2], 10)
  return `${year}/${month}/${day}`
}

// 获取季度
const getDateQuarter = (date: string) => {
  const parts = date.split('-')
  const month = parseInt(parts[1], 10)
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
</script>

<style scoped>
.report-summary-container {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.summary-header {
  padding: 20px 24px;
  border-bottom: 1px solid #ebeef5;
  background: #f8f9fa;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.summary-content {
  padding: 24px;
}

.report-date {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 10px 15px;
  background: #ecf5ff;
  border-left: 4px solid #409eff;
  border-radius: 4px;
}

.date-icon {
  font-size: 16px;
  color: #409eff;
}

.date-text {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.summary-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.summary-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e4e7ed;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e4e7ed;
}

.title-icon {
  color: #409eff;
  font-size: 18px;
}

.table-group {
  margin-bottom: 24px;
}

.table-group:last-child {
  margin-bottom: 0;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f0f7ff;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.table-icon {
  font-size: 16px;
  color: #409eff;
}

.table-wrapper {
  overflow-x: auto;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  background: white;
}

.financial-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.financial-table th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 8px;
  text-align: center;
  border: 1px solid #e4e7ed;
  white-space: nowrap;
}

.financial-table td {
  padding: 12px 8px;
  border: 1px solid #e4e7ed;
  text-align: center;
  vertical-align: middle;
}

.financial-table tbody tr:nth-child(even) {
  background: #fafbfc;
}

.financial-table tbody tr:hover {
  background: #f0f7ff;
}

.fixed-column {
  position: sticky;
  left: 0;
  background: #f8f9ff !important;
  z-index: 10;
  min-width: 160px;
  text-align: left !important;
  font-weight: 600;
}

.subject-name {
  color: #303133;
  font-size: 13px;
}

.date-column {
  min-width: 120px;
}

.date-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-main {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.date-quarter {
  font-size: 10px;
  color: #909399;
  background: #e4e7ed;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.data-cell {
  min-width: 100px;
}

.value-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.value-number {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.value-number.positive {
  color: #67c23a;
}

.value-number.negative {
  color: #f56c6c;
}

.value-number.neutral {
  color: #909399;
}

.value-unit {
  font-size: 10px;
  color: #909399;
  background: #f5f7fa;
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.empty-text {
  font-size: 14px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .summary-content {
    padding: 20px;
  }
  
  .summary-sections {
    gap: 24px;
  }
  
  .summary-section {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .summary-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .summary-content {
    padding: 16px;
  }
  
  .summary-sections {
    gap: 20px;
  }
  
  .summary-section {
    padding: 12px;
  }
  
  .section-title {
    font-size: 14px;
  }
  
  .table-title {
    font-size: 13px;
  }
  
  .financial-table th,
  .financial-table td {
    padding: 8px 4px;
    font-size: 12px;
  }
  
  .fixed-column {
    min-width: 120px;
  }
  
  .date-column {
    min-width: 80px;
  }
  
  .date-main {
    font-size: 11px;
  }
  
  .value-number {
    font-size: 12px;
  }
  
  .value-unit {
    font-size: 9px;
  }
}

/* 滚动条样式 */
.table-wrapper::-webkit-scrollbar {
  height: 6px;
}

.table-wrapper::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
