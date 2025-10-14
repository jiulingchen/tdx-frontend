<template>
  <div class="shareholder-count-changes">
    <div class="section-content">
      <div v-if="loading" class="loading-state">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="error" class="error-state">
        <el-alert :title="error" type="error" show-icon />
      </div>
      
      <div v-else-if="!hasData" class="empty-state">
        <el-empty description="暂无股东户数变化数据" />
      </div>
      
      <div v-else class="changes-content">
        <!-- 最新数据概览 -->
        <div class="overview-cards">
          <div class="overview-card">
            <div class="card-label">最新股东户数</div>
            <div class="card-value">{{ formatNumber(shareholderData?.latestCount) }}</div>
          </div>
          <div class="overview-card">
            <div class="card-label">最新变化</div>
            <div class="card-value" :class="getChangeClass(shareholderData?.latestChange)">
              {{ formatChange(shareholderData?.latestChange) }}
            </div>
          </div>
          <div class="overview-card">
            <div class="card-label">最新股价</div>
            <div class="card-value">{{ getLatestStockPrice() }}元</div>
          </div>
          <div class="overview-card">
            <div class="card-label">户均流通股</div>
            <div class="card-value">{{ getLatestAvgShares() }}</div>
          </div>
        </div>
        
        <!-- 股东户数变化表格 -->
        <div v-if="shareholderData?.summaryData" class="changes-table-container">
          <div class="table-header">
            <h4>股东户数变化详情</h4>
            <el-button size="small" @click="toggleTableView">
              {{ showTable ? '图表视图' : '表格视图' }}
            </el-button>
          </div>
          
          <div v-if="showTable" class="changes-table">
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>截止日期</th>
                    <th>股东户数(户)</th>
                    <th>变动户数(户)</th>
                    <th>变动幅度(%)</th>
                    <th>股价(元)</th>
                    <th>户均流通股(股)</th>
                    <th>较上期变化(%)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="row in shareholderData.summaryData.dataRows" 
                    :key="row.date"
                  >
                    <td>{{ row.date }}</td>
                    <td>{{ row.shareholderCount }}</td>
                    <td :class="getChangeClass(row.changeCount)">
                      {{ row.changeCount }}
                    </td>
                    <td :class="getChangeClass(row.changeRatio)">
                      {{ row.changeRatio }}%
                    </td>
                    <td>{{ row.stockPrice }}</td>
                    <td>{{ row.avgShares }}</td>
                    <td :class="getChangeClass(row.periodChange)">
                      {{ row.periodChange }}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div v-else class="chart-view">
            <div class="chart-container">
              <div class="chart-title">股东户数变化趋势</div>
              <div class="simple-chart">
                <div 
                  v-for="(row, index) in shareholderData.summaryData.dataRows.slice(0, 10)" 
                  :key="row.date"
                  class="chart-bar"
                  :style="{ height: getBarHeight(row.shareholderCount, shareholderData.summaryData.dataRows) + '%' }"
                  :title="`${row.date}: ${row.shareholderCount}`"
                >
                  <div class="bar-value">{{ formatNumber(row.shareholderCount) }}</div>
                </div>
              </div>
              <div class="chart-labels">
                <span 
                  v-for="row in shareholderData.summaryData.dataRows.slice(0, 10)" 
                  :key="row.date"
                  class="chart-label"
                >
                  {{ formatDate(row.date) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 原有逻辑（兼容性） -->
        <div v-else-if="shareholderData?.changes?.length" class="chart-container">
          <div class="chart-header">
            <span class="chart-title">股东户数变化趋势</span>
            <el-button size="small" type="primary" @click="toggleChartView">
              {{ showChart ? '表格视图' : '图表视图' }}
            </el-button>
          </div>
          
          <div v-if="showChart" class="chart-content">
            <div class="simple-chart">
              <div 
                v-for="(change, index) in displayChanges" 
                :key="change.date"
                class="chart-bar"
                :style="{ height: getBarHeight(change.shareholderCount) + '%' }"
                :title="`${change.date}: ${formatNumber(change.shareholderCount)}户`"
              >
                <div class="bar-value">{{ formatNumber(change.shareholderCount) }}</div>
              </div>
            </div>
            <div class="chart-labels">
              <span 
                v-for="change in displayChanges" 
                :key="change.date"
                class="chart-label"
              >
                {{ formatDate(change.date) }}
              </span>
            </div>
          </div>
          
          <div v-else class="table-content">
            <div class="table-header">
              <span class="header-item">日期</span>
              <span class="header-item">股东户数</span>
              <span class="header-item">变化</span>
              <span class="header-item">变化率</span>
            </div>
            <div class="table-body">
              <div 
                v-for="change in shareholderData.changes" 
                :key="change.date"
                class="table-row"
              >
                <span class="row-date">{{ formatDate(change.date) }}</span>
                <span class="row-count">{{ formatNumber(change.shareholderCount) }}</span>
                <span class="row-change" :class="getChangeClass(change.change)">
                  {{ formatChange(change.change) }}
                </span>
                <span class="row-ratio" :class="getChangeClass(change.changeRatio)">
                  {{ change.changeRatio }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'

// Props
interface Props {
  data?: any | null
  loading?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: null,
  loading: false,
  error: ''
})

// 响应式数据
const showChart = ref(true)
const showTable = ref(true)
const cachedData = ref<any>(null)
const lastDataHash = ref('')

// 优化的计算属性 - 使用缓存
const shareholderData = computed(() => {
  if (!props.data) return null
  
  // 生成数据哈希
  const dataHash = JSON.stringify(props.data)
  
  // 如果数据没有变化，直接返回缓存
  if (dataHash === lastDataHash.value && cachedData.value) {
    return cachedData.value
  }
  
  // 缓存新数据
  cachedData.value = props.data
  lastDataHash.value = dataHash
  
  return props.data
})

const hasData = computed(() => {
  return shareholderData.value && (
    shareholderData.value.latestCount ||
    shareholderData.value.latestChange ||
    (shareholderData.value.changes && shareholderData.value.changes.length > 0) ||
    (shareholderData.value as any)?.summaryData
  )
})

const displayChanges = computed(() => {
  if (!shareholderData.value?.changes) return []
  // 最多显示10个数据点
  return shareholderData.value.changes.slice(0, 10)
})

// 方法
const getChangeClass = (change?: string) => {
  if (!change) return ''
  if (change.startsWith('+')) return 'change-positive'
  if (change.startsWith('-')) return 'change-negative'
  return ''
}

const formatNumber = (value?: string) => {
  if (!value) return '0'
  const num = parseFloat(value.replace(/,/g, ''))
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return value
}

const formatChange = (change?: string) => {
  if (!change) return '0'
  return change.startsWith('+') ? change : (change.startsWith('-') ? change : '+' + change)
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const getBarHeight = (value?: string, allValues?: any[]) => {
  if (!value) return 0
  
  let values: number[]
  if (allValues && allValues.length > 0) {
    values = allValues.map(v => parseFloat(v.shareholderCount.replace(/,/g, '')))
  } else if (displayChanges.value.length > 0) {
    values = displayChanges.value.map(c => parseFloat(c.shareholderCount.replace(/,/g, '')))
  } else {
    return 0
  }
  
  const max = Math.max(...values)
  const min = Math.min(...values)
  const current = parseFloat(value.replace(/,/g, ''))
  
  if (max === min) return 50
  return ((current - min) / (max - min)) * 80 + 10
}

const toggleChartView = () => {
  showChart.value = !showChart.value
}

const toggleTableView = () => {
  showTable.value = !showTable.value
}

const getLatestStockPrice = () => {
  if ((shareholderData.value as any)?.summaryData?.latestStockPrice) {
    return (shareholderData.value as any).summaryData.latestStockPrice
  }
  return '0'
}

const getLatestAvgShares = () => {
  if ((shareholderData.value as any)?.summaryData?.latestAvgShares) {
    return (shareholderData.value as any).summaryData.latestAvgShares
  }
  return '0'
}

// 使用 watchEffect 优化响应式更新
watchEffect(() => {
  // 当 data 变化时，清除缓存
  const currentDataHash = JSON.stringify(props.data)
  if (currentDataHash !== lastDataHash.value) {
    cachedData.value = null
    lastDataHash.value = currentDataHash
  }
})
</script>

<style scoped>
.shareholder-count-changes {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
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

.changes-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.overview-card {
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

.card-value.change-positive {
  color: #67c23a;
}

.card-value.change-negative {
  color: #f56c6c;
}

.chart-container {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.chart-content {
  padding: 16px;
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

.table-content {
  padding: 16px;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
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

.table-body {
  max-height: 300px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.row-date,
.row-count,
.row-change,
.row-ratio {
  text-align: center;
  color: #606266;
}

.row-change.change-positive,
.row-ratio.change-positive {
  color: #67c23a;
}

.row-change.change-negative,
.row-ratio.change-negative {
  color: #f56c6c;
}

/* 股东户数变化表格样式 */
.changes-table-container {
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
  max-height: 500px;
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
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  
  .header-item,
  .row-date,
  .row-count,
  .row-change,
  .row-ratio {
    text-align: left;
  }
  
  .simple-chart {
    height: 150px;
  }
  
  .data-table {
    font-size: 10px;
  }
  
  .data-table th,
  .data-table td {
    padding: 4px 6px;
  }
}
</style>
