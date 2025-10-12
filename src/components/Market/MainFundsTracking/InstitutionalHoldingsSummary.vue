<template>
  <div class="institutional-holdings-summary">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><OfficeBuilding /></el-icon>
        <div class="header-content">
          <h3 class="header-title">机构持股汇总</h3>
          <span class="header-subtitle">Institutional Holdings Summary</span>
        </div>
      </div>
    </div>
    
    <div class="section-content">
      <div v-if="loading" class="loading-state">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="error" class="error-state">
        <el-alert :title="error" type="error" show-icon />
      </div>
      
      <div v-else-if="!hasData" class="empty-state">
        <el-empty description="暂无机构持股数据" />
      </div>
      
      <div v-else class="holdings-content">
        <!-- 汇总信息卡片 -->
        <div class="summary-cards">
          <div class="summary-card">
            <div class="card-label">机构总持股比例</div>
            <div class="card-value">{{ institutionalData?.totalInstitutionalRatio || '0%' }}</div>
          </div>
          <div class="summary-card">
            <div class="card-label">持仓趋势</div>
            <div class="card-value" :class="getTrendClass(institutionalData?.institutionalTrend)">
              {{ institutionalData?.institutionalTrend || '未知' }}
            </div>
          </div>
          <div class="summary-card">
            <div class="card-label">机构数量</div>
            <div class="card-value">{{ getInstitutionCount() }}家</div>
          </div>
          <div class="summary-card">
            <div class="card-label">累计持有</div>
            <div class="card-value">{{ formatNumber(getTotalHolding()) }}</div>
          </div>
        </div>
        
        <!-- 机构持股汇总表格 -->
        <div v-if="institutionalData?.summaryData" class="summary-table-container">
          <div class="table-header">
            <h4>机构持股汇总趋势</h4>
            <el-button size="small" @click="toggleTableView">
              {{ showTable ? '图表视图' : '表格视图' }}
            </el-button>
          </div>
          
          <div v-if="showTable" class="summary-table">
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>报告日期</th>
                    <th v-for="date in institutionalData.summaryData.dates" :key="date">
                      {{ formatDate(date) }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="row-label">机构数量(家)</td>
                    <td v-for="count in institutionalData.summaryData.institutionCounts" :key="count">
                      {{ count }}
                    </td>
                  </tr>
                  <tr>
                    <td class="row-label">累计持有(股)</td>
                    <td v-for="holding in institutionalData.summaryData.totalHoldings" :key="holding">
                      {{ formatNumber(holding) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="row-label">较上期变化(股)</td>
                    <td v-for="change in institutionalData.summaryData.changes" :key="change" 
                        :class="getChangeClass(change)">
                      {{ change }}
                    </td>
                  </tr>
                  <tr>
                    <td class="row-label">累计持仓比例</td>
                    <td v-for="ratio in institutionalData.summaryData.ratios" :key="ratio">
                      {{ ratio }}
                    </td>
                  </tr>
                  <tr>
                    <td class="row-label">基金持股(股)</td>
                    <td v-for="fundHolding in institutionalData.summaryData.fundHoldings" :key="fundHolding">
                      {{ formatNumber(fundHolding) }}
                    </td>
                  </tr>
                  <tr>
                    <td class="row-label">基金持仓比例</td>
                    <td v-for="fundRatio in institutionalData.summaryData.fundRatios" :key="fundRatio">
                      {{ fundRatio }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div v-else class="chart-view">
            <div class="chart-container">
              <div class="chart-title">机构数量变化趋势</div>
              <div class="simple-chart">
                <div 
                  v-for="(count, index) in institutionalData.summaryData.institutionCounts" 
                  :key="index"
                  class="chart-bar"
                  :style="{ height: getBarHeight(count, institutionalData.summaryData.institutionCounts) + '%' }"
                  :title="`${formatDate(institutionalData.summaryData.dates[index])}: ${count}家`"
                >
                  <div class="bar-value">{{ count }}</div>
                </div>
              </div>
              <div class="chart-labels">
                <span 
                  v-for="date in institutionalData.summaryData.dates" 
                  :key="date"
                  class="chart-label"
                >
                  {{ formatDate(date) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 机构列表（原有逻辑） -->
        <div v-else-if="institutionalData?.institutions?.length" class="institutions-list">
          <div class="list-header">
            <span class="header-item">机构名称</span>
            <span class="header-item">持股数量</span>
            <span class="header-item">持股比例</span>
            <span class="header-item">变化</span>
            <span class="header-item">持股市值</span>
          </div>
          <div class="list-content">
            <div 
              v-for="institution in institutionalData.institutions" 
              :key="institution.name"
              class="institution-item"
            >
              <span class="item-name">{{ institution.name }}</span>
              <span class="item-shares">{{ formatNumber(institution.shares) }}</span>
              <span class="item-ratio">{{ institution.ratio }}</span>
              <span class="item-change" :class="getChangeClass(institution.change)">
                {{ institution.change }}
              </span>
              <span class="item-value">{{ formatNumber(institution.marketValue) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { OfficeBuilding } from '@element-plus/icons-vue'
import type { InstitutionalHoldingsData } from '../../../modules/market/types/mainFundsTrackingTypes'
import { parseInstitutionalHoldingsSummary, formatNumber, getTrendDescription } from '../../../modules/market/parsers/institutionalHoldingsSummaryParser'

// Props
interface Props {
  data?: InstitutionalHoldingsData | null
  rawContent?: string  // 原始数据内容
  loading?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: null,
  rawContent: '',
  loading: false,
  error: ''
})

// 响应式数据
const showTable = ref(true)

// 计算属性
const parsedSummaryData = computed(() => {
  if (props.rawContent) {
    return parseInstitutionalHoldingsSummary(props.rawContent)
  }
  return null
})

const hasData = computed(() => {
  // 优先使用解析后的汇总数据
  if (parsedSummaryData.value) {
    return true
  }
  
  // 回退到原有数据结构
  if (props.data && (
    props.data.totalInstitutionalRatio ||
    props.data.institutionalTrend ||
    (props.data.institutions && props.data.institutions.length > 0) ||
    props.data.summaryData
  )) {
    return true
  }
  
  return false
})

const institutionalData = computed(() => {
  // 如果有解析后的汇总数据，构造完整的数据结构
  if (parsedSummaryData.value) {
    const summaryData = parsedSummaryData.value
    return {
      totalInstitutionalRatio: summaryData.ratios[0] || '0%',
      institutionalTrend: getTrendDescription(summaryData.changes),
      summaryData: summaryData,
      institutions: [] // 汇总数据不包含具体机构列表
    } as InstitutionalHoldingsData
  }
  
  return props.data
})

// 方法
const getTrendClass = (trend?: string) => {
  if (!trend) return ''
  if (trend.includes('增持')) return 'trend-positive'
  if (trend.includes('减持')) return 'trend-negative'
  return ''
}

const getChangeClass = (change?: string) => {
  if (!change) return ''
  if (change.startsWith('+')) return 'change-positive'
  if (change.startsWith('-')) return 'change-negative'
  return ''
}

const getInstitutionCount = () => {
  if (institutionalData.value?.summaryData?.latestInstitutionCount) {
    return institutionalData.value.summaryData.latestInstitutionCount
  }
  return institutionalData.value?.institutions?.length || 0
}

const getTotalHolding = () => {
  if (institutionalData.value?.summaryData?.latestTotalHolding) {
    return institutionalData.value.summaryData.latestTotalHolding
  }
  return '0'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  // 直接返回原始日期字符串，因为已经是YYYY-MM-DD格式
  return dateStr
}

const getBarHeight = (value: string, allValues: string[]) => {
  if (!value || !allValues.length) return 0
  
  const values = allValues.map(v => parseFloat(v.replace(/[^\d.]/g, '')))
  const max = Math.max(...values)
  const min = Math.min(...values)
  const current = parseFloat(value.replace(/[^\d.]/g, ''))
  
  if (max === min) return 50
  return ((current - min) / (max - min)) * 80 + 10
}

const toggleTableView = () => {
  showTable.value = !showTable.value
}
</script>

<style scoped>
.institutional-holdings-summary {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}

.section-header {
  background: #f5f7fa;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
}

.section-content {
  padding: 16px;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 120px;
}

.holdings-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.summary-card {
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  text-align: center;
  background: #fafafa;
}

.card-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
}

.card-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-value.trend-positive {
  color: #67c23a;
}

.card-value.trend-negative {
  color: #f56c6c;
}

.institutions-list {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.list-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-size: 12px;
  font-weight: 600;
  color: #606266;
}

.header-item {
  text-align: center;
}

.list-content {
  max-height: 300px;
  overflow-y: auto;
}

.institution-item {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  align-items: center;
}

.institution-item:last-child {
  border-bottom: none;
}

.item-name {
  font-weight: 500;
  color: #303133;
  text-align: left;
}

.item-shares,
.item-ratio,
.item-value {
  text-align: center;
  color: #606266;
}

.item-change {
  text-align: center;
  font-weight: 500;
}

.item-change.change-positive {
  color: #67c23a;
}

.item-change.change-negative {
  color: #f56c6c;
}

/* 汇总表格样式 */
.summary-table-container {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
  margin-top: 16px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.table-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.table-wrapper {
  overflow-x: auto;
  max-height: 400px;
  overflow-y: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.data-table th,
.data-table td {
  padding: 8px 12px;
  text-align: center;
  border: 1px solid #e4e7ed;
  white-space: nowrap;
}

.data-table th {
  background: #f5f7fa;
  font-weight: 600;
  color: #606266;
  position: sticky;
  top: 0;
  z-index: 1;
}

.data-table .row-label {
  background: #f9f9f9;
  font-weight: 500;
  color: #303133;
  text-align: left;
  position: sticky;
  left: 0;
  z-index: 1;
}

.data-table td.change-positive {
  color: #67c23a;
  font-weight: 500;
}

.data-table td.change-negative {
  color: #f56c6c;
  font-weight: 500;
}

/* 图表视图样式 */
.chart-view {
  padding: 16px;
}

.chart-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  text-align: center;
}

.simple-chart {
  display: flex;
  align-items: end;
  justify-content: space-between;
  height: 200px;
  gap: 4px;
  margin-bottom: 8px;
}

.chart-bar {
  flex: 1;
  background: linear-gradient(to top, #409eff, #67c23a);
  border-radius: 2px 2px 0 0;
  position: relative;
  min-height: 20px;
  display: flex;
  align-items: end;
  justify-content: center;
}

.bar-value {
  position: absolute;
  bottom: -20px;
  font-size: 10px;
  color: #606266;
  transform: rotate(-45deg);
  white-space: nowrap;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  gap: 4px;
}

.chart-label {
  flex: 1;
  font-size: 10px;
  color: #909399;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .list-header,
  .institution-item {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  
  .header-item,
  .item-name,
  .item-shares,
  .item-ratio,
  .item-change,
  .item-value {
    text-align: left;
  }
  
  .data-table {
    font-size: 10px;
  }
  
  .data-table th,
  .data-table td {
    padding: 4px 6px;
  }
  
  .simple-chart {
    height: 150px;
  }
}
</style>
