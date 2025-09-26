<template>
  <div class="financial-indicators-container">
    <div class="indicators-header">
      <div class="header-content">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <h3 class="header-title">财务指标</h3>
        <span class="header-subtitle">Financial Indicators</span>
      </div>
    </div>

    <div class="indicators-content">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="hasIndicators" class="indicators-sections">
        <!-- 主要财务指标 -->
        <div class="indicator-section" v-if="indicators?.mainIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><DataAnalysis /></el-icon>
            <span>主要财务指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.mainIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.mainIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.mainIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.mainIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.mainIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.mainIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.mainIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.mainIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 偿债能力指标 -->
        <div class="indicator-section" v-if="indicators?.solvencyIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><Money /></el-icon>
            <span>偿债能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.solvencyIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.solvencyIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.solvencyIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.solvencyIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.solvencyIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.solvencyIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.solvencyIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.solvencyIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 运营能力指标 -->
        <div class="indicator-section" v-if="indicators?.operationalIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><Operation /></el-icon>
            <span>运营能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.operationalIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.operationalIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.operationalIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.operationalIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.operationalIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.operationalIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.operationalIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.operationalIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 盈利能力指标 -->
        <div class="indicator-section" v-if="indicators?.profitabilityIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>盈利能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.profitabilityIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.profitabilityIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.profitabilityIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.profitabilityIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.profitabilityIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.profitabilityIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.profitabilityIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.profitabilityIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <!-- 发展能力指标 -->
        <div class="indicator-section" v-if="indicators?.growthIndicators?.length">
          <div class="section-title">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span>发展能力指标</span>
          </div>
          
          <!-- 年度数据表格 -->
          <div class="table-group" v-if="getAnnualData(indicators.growthIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Calendar /></el-icon>
              <span>年度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getAnnualDates(indicators.growthIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getAnnualData(indicators.growthIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getAnnualDates(indicators.growthIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 季度数据表格 -->
          <div class="table-group" v-if="getQuarterlyData(indicators.growthIndicators).length > 0">
            <div class="table-title">
              <el-icon class="table-icon"><Clock /></el-icon>
              <span>季度数据</span>
            </div>
            <div class="table-wrapper">
              <table class="financial-table">
                <thead>
                  <tr>
                    <th class="fixed-column">指标名称</th>
                    <th v-for="date in getQuarterlyDates(indicators.growthIndicators)" :key="date" class="date-column">
                      <div class="date-header">
                        <div class="date-main">{{ formatDateDisplay(date) }}</div>
                        <div class="date-quarter">{{ getDateQuarter(date) }}</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in getQuarterlyData(indicators.growthIndicators)" :key="item.name">
                    <td class="fixed-column indicator-name">{{ item.name }}</td>
                    <td v-for="date in getQuarterlyDates(indicators.growthIndicators)" :key="date" class="data-cell">
                      <div class="value-container">
                        <span class="value-number" :class="getValueClass(item.values[date]?.value)">
                          {{ formatNumber(item.values[date]?.value || 0) }}
                        </span>
                        <span v-if="item.values[date]?.unit" class="value-unit">{{ item.values[date].unit }}</span>
                        <div v-if="item.values[date]?.change !== undefined" class="change-indicator">
                          <span class="change-text" :class="getChangeClass(item.values[date].change)">
                            {{ formatChange(item.values[date].change) }}
                          </span>
                        </div>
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
        <el-icon class="empty-icon"><TrendCharts /></el-icon>
        <p class="empty-text">暂无财务指标数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { TrendCharts, DataAnalysis, Money, Operation, Calendar, Clock } from '@element-plus/icons-vue'
import type { FinancialIndicators } from '@/utils/financialDataParser'

const props = defineProps<{
  loading?: boolean
  indicators?: FinancialIndicators
}>()

const hasIndicators = computed(() => {
  return props.indicators && (
    (props.indicators.mainIndicators && props.indicators.mainIndicators.length > 0) ||
    (props.indicators.solvencyIndicators && props.indicators.solvencyIndicators.length > 0) ||
    (props.indicators.operationalIndicators && props.indicators.operationalIndicators.length > 0) ||
    (props.indicators.profitabilityIndicators && props.indicators.profitabilityIndicators.length > 0) ||
    (props.indicators.growthIndicators && props.indicators.growthIndicators.length > 0)
  )
})

// 判断是否为年度数据（12月31日）
const isAnnualDate = (date: string): boolean => {
  return date.includes('-12-31')
}

// 判断是否为季度数据（非12月31日）
const isQuarterlyDate = (date: string): boolean => {
  return !date.includes('-12-31')
}

// 获取年度数据
const getAnnualData = (indicators: any[]) => {
  if (!indicators || indicators.length === 0) return []
  
  return indicators.map(indicator => {
    const annualValues: Record<string, any> = {}
    Object.keys(indicator.values).forEach(date => {
      if (isAnnualDate(date)) {
        annualValues[date] = indicator.values[date]
      }
    })
    return {
      ...indicator,
      values: annualValues
    }
  }).filter(item => Object.keys(item.values).length > 0)
}

// 获取季度数据
const getQuarterlyData = (indicators: any[]) => {
  if (!indicators || indicators.length === 0) return []
  
  return indicators.map(indicator => {
    const quarterlyValues: Record<string, any> = {}
    Object.keys(indicator.values).forEach(date => {
      if (isQuarterlyDate(date)) {
        quarterlyValues[date] = indicator.values[date]
      }
    })
    return {
      ...indicator,
      values: quarterlyValues
    }
  }).filter(item => Object.keys(item.values).length > 0)
}

// 获取年度日期列
const getAnnualDates = (indicators: any[]) => {
  if (!indicators || indicators.length === 0) return []
  
  const allDates = new Set<string>()
  indicators.forEach(item => {
    Object.keys(item.values).forEach(date => {
      if (isAnnualDate(date)) {
        allDates.add(date)
      }
    })
  })
  return Array.from(allDates).sort((a, b) => b.localeCompare(a))
}

// 获取季度日期列
const getQuarterlyDates = (indicators: any[]) => {
  if (!indicators || indicators.length === 0) return []
  
  const allDates = new Set<string>()
  indicators.forEach(item => {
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
  const year = parts[0] || ''
  const month = parseInt(parts[1] || '0', 10)
  const day = parseInt(parts[2] || '0', 10)
  return `${year}/${month}/${day}`
}

// 获取季度
const getDateQuarter = (date: string) => {
  const parts = date.split('-')
  const month = parseInt(parts[1] || '0', 10)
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

// 获取变化样式类
const getChangeClass = (change: number) => {
  if (change > 0) return 'change-positive'
  if (change < 0) return 'change-negative'
  return 'change-neutral'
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

// 格式化变化率
const formatChange = (change: number): string => {
  const sign = change > 0 ? '+' : ''
  if (change % 1 !== 0) {
    return sign + change.toFixed(2) + '%'
  }
  return sign + change.toString() + '%'
}
</script>

<style scoped>
.financial-indicators-container {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.indicators-header {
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

.indicators-content {
  padding: 24px;
}

.indicators-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.indicator-section {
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

.indicator-name {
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

.change-indicator {
  margin-top: 2px;
}

.change-text {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 3px;
}

.change-text.change-positive {
  color: #67c23a;
  background: #f0f9ff;
}

.change-text.change-negative {
  color: #f56c6c;
  background: #fef0f0;
}

.change-text.change-neutral {
  color: #909399;
  background: #f5f7fa;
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
  .indicators-content {
    padding: 20px;
  }
  
  .indicators-sections {
    gap: 24px;
  }
  
  .indicator-section {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .indicators-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .indicators-content {
    padding: 16px;
  }
  
  .indicators-sections {
    gap: 20px;
  }
  
  .indicator-section {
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
  
  .change-text {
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
