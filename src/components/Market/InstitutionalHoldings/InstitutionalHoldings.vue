<template>
  <el-card class="institutional-holdings-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          <div class="header-content">
            <h3 class="header-title">机构持股变化</h3>
            <span class="header-subtitle">机构投资动态</span>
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
      <div class="holdings-sections">
        <!-- 机构持股表格 -->
        <div class="holdings-section" v-if="holdingsData && holdingsData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">机构持股数据</h4>
          </div>
          <div class="section-content">
            <div class="table-wrapper">
              <table class="holdings-table">
                <thead>
                  <tr>
                    <th v-for="(header, i) in tableHeaders" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, r) in holdingsData" :key="r">
                    <td 
                      v-for="(cell, c) in row" 
                      :key="c" 
                      :class="[ 
                        c === 0 ? 'kcol' : '', 
                        isNumeric(cell) ? classifyNumeric(cell) : '',
                        getCellClass(c, cell),
                        shouldAnimateCell(c, cell) ? 'animate' : ''
                      ]"
                    >
                      {{ formatCellData(cell) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 机构持股摘要信息 -->
        <div class="holdings-section" v-if="summaryData && summaryData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><DataAnalysis /></el-icon>
            <h4 class="section-title">持股摘要</h4>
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

        <!-- 机构持股变化趋势 -->
        <div class="holdings-section" v-if="trendData && trendData.length > 0">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">持股变化趋势</h4>
          </div>
          <div class="section-content">
            <div class="trend-list">
              <div v-for="(trend, i) in trendData" :key="i" class="trend-item">
                <div class="trend-header">
                  <span class="trend-period">{{ trend.period }}</span>
                  <el-tag :type="getTrendType(trend.change)" size="small">{{ trend.change }}</el-tag>
                </div>
                <div class="trend-details">
                  <span v-for="(detail, d) in trend.details" :key="d" class="trend-detail">{{ detail }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 无数据状态 -->
        <div class="empty-state" v-if="!hasAnyData">
          <div class="empty-content">
            <el-icon class="empty-icon"><OfficeBuilding /></el-icon>
            <h4 class="empty-title">暂无机构持股数据</h4>
            <p class="empty-description">当前没有机构持股变化信息</p>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { useInstitutionalHoldings } from '../scripts/InstitutionalHoldings'
import { OfficeBuilding, TrendCharts, DataAnalysis } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  data?: any
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}>(), {
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

const {
  // 数据
  holdingsData,
  tableHeaders,
  summaryData,
  trendData,
  hasAnyData,
  
  // 方法
  getImportanceType,
  getImportanceText,
  formatDate,
  isNumeric,
  classifyNumeric,
  getCellClass,
  getValueClass,
  getTrendType,
  formatCellData,
  shouldAnimateCell
} = useInstitutionalHoldings(props)
</script>

<style scoped src="@/assets/styles/market/InstitutionalHoldings.css"></style>