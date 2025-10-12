<template>
  <div class="northbound-funds-details">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">北向资金持股明细</h3>
          <span class="header-subtitle">Northbound Funds Holdings</span>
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
        <el-empty description="暂无北向资金持股数据" />
      </div>
      
      <div v-else class="funds-content">
        <!-- 汇总信息 -->
        <div class="summary-cards">
          <div class="summary-card">
            <div class="card-label">最新持股数量</div>
            <div class="card-value">{{ formatNumber(getLatestShares()) }}</div>
          </div>
          <div class="summary-card">
            <div class="card-label">最新持股比例</div>
            <div class="card-value">{{ getLatestRatio() }}</div>
          </div>
          <div class="summary-card">
            <div class="card-label">最新变化</div>
            <div class="card-value" :class="getChangeClass(getLatestChangeShares())">
              {{ formatChange(getLatestChangeShares()) }}
            </div>
          </div>
          <div class="summary-card">
            <div class="card-label">最新股价</div>
            <div class="card-value">{{ getLatestStockPrice() }}元</div>
          </div>
        </div>
        
        <!-- 北向资金持股明细表格 -->
        <div v-if="northboundData?.summaryData?.dataRows?.length" class="funds-table-container">
          <div class="table-header">
            <h4>北向资金持股明细</h4>
            <el-button size="small" @click="toggleTableView">
              {{ showTable ? '图表视图' : '表格视图' }}
            </el-button>
          </div>
          
          <div v-if="showTable" class="funds-table">
            <div class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>截止日期</th>
                    <th>持股数(股)</th>
                    <th>占总股本比例(%)</th>
                    <th>变动股数(股)</th>
                    <th>变动幅度(%)</th>
                    <th>股价(元)</th>
                    <th>成交量(股)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="row in northboundData.summaryData.dataRows" 
                    :key="row.date"
                  >
                    <td>{{ row.date }}</td>
                    <td>{{ row.shares }}</td>
                    <td>{{ row.ratio }}%</td>
                    <td :class="getChangeClass(row.changeShares)">
                      {{ row.changeShares }}
                    </td>
                    <td :class="getChangeClass(row.changeRatio)">
                      {{ row.changeRatio }}%
                    </td>
                    <td>{{ row.stockPrice }}</td>
                    <td>{{ row.volume }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div v-else class="chart-view">
            <div class="chart-container">
              <div class="chart-title">北向资金持股变化趋势</div>
              <div class="simple-chart">
                <div 
                  v-for="(row, index) in northboundData.summaryData.dataRows.slice(0, 10)" 
                  :key="row.date"
                  class="chart-bar"
                  :style="{ height: getBarHeight(row.shares, northboundData.summaryData.dataRows) + '%' }"
                  :title="`${row.date}: ${row.shares}`"
                >
                  <div class="bar-value">{{ formatNumber(row.shares) }}</div>
                </div>
              </div>
              <div class="chart-labels">
                <span 
                  v-for="row in northboundData.summaryData.dataRows.slice(0, 10)" 
                  :key="row.date"
                  class="chart-label"
                >
                  {{ formatDate(row.date) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 如果没有summaryData，显示基本信息 -->
        <div v-else-if="northboundData?.funds?.length" class="funds-list">
          <div class="list-header">
            <span class="header-item">资金名称</span>
            <span class="header-item">持股数量</span>
            <span class="header-item">持股比例</span>
            <span class="header-item">变化</span>
            <span class="header-item">持股市值</span>
          </div>
          <div class="list-content">
            <div 
              v-for="fund in northboundData.funds" 
              :key="fund.name"
              class="fund-item"
            >
              <span class="item-name">{{ fund.name }}</span>
              <span class="item-shares">{{ formatNumber(fund.shares) }}</span>
              <span class="item-ratio">{{ fund.ratio }}</span>
              <span class="item-change" :class="getChangeClass(fund.change)">
                {{ formatChange(fund.change) }}
              </span>
              <span class="item-value">{{ formatNumber(fund.marketValue) }}</span>
            </div>
          </div>
        </div>
        
        <!-- 变化趋势分析 -->
        <div v-if="northboundData?.summaryData?.dataRows?.length" class="trend-analysis">
          <div class="analysis-header">
            <span class="analysis-title">北向资金变化趋势</span>
          </div>
          <div class="analysis-content">
            <div class="trend-stats">
              <div class="stat-item">
                <span class="stat-label">增持次数：</span>
                <span class="stat-value positive">{{ getIncreaseCount() }}次</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">减持次数：</span>
                <span class="stat-value negative">{{ getDecreaseCount() }}次</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">持平次数：</span>
                <span class="stat-value">{{ getUnchangedCount() }}次</span>
              </div>
            </div>
            
            <!-- 变化分布图 -->
            <div class="change-distribution">
              <div 
                v-for="row in northboundData.summaryData.dataRows.slice(0, 8)" 
                :key="row.date"
                class="distribution-item"
              >
                <div class="fund-name">{{ formatDate(row.date) }}</div>
                <div class="change-bar">
                  <div 
                    class="bar-fill" 
                    :class="getChangeClass(row.changeShares)"
                    :style="{ width: getChangeWidth(row.changeShares) + '%' }"
                  ></div>
                </div>
                <div class="change-value" :class="getChangeClass(row.changeShares)">
                  {{ formatChange(row.changeShares) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { TrendCharts } from '@element-plus/icons-vue'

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
const showTable = ref(true)

// 计算属性
const hasData = computed(() => {
  return props.data && (
    props.data.totalShares ||
    props.data.totalRatio ||
    (props.data.funds && props.data.funds.length > 0) ||
    (props.data as any)?.summaryData
  )
})

const northboundData = computed(() => props.data)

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
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万'
  }
  return value
}

const formatChange = (change?: string) => {
  if (!change) return '0'
  return change.startsWith('+') ? change : (change.startsWith('-') ? change : '+' + change)
}

const getIncreaseCount = () => {
  if (!northboundData.value?.summaryData?.dataRows) return 0
  return northboundData.value.summaryData.dataRows.filter((row: any) => 
    row.changeShares && row.changeShares.startsWith('+')
  ).length
}

const getDecreaseCount = () => {
  if (!northboundData.value?.summaryData?.dataRows) return 0
  return northboundData.value.summaryData.dataRows.filter((row: any) => 
    row.changeShares && row.changeShares.startsWith('-')
  ).length
}

const getUnchangedCount = () => {
  if (!northboundData.value?.summaryData?.dataRows) return 0
  return northboundData.value.summaryData.dataRows.filter((row: any) => 
    !row.changeShares || (!row.changeShares.startsWith('+') && !row.changeShares.startsWith('-'))
  ).length
}

const getChangeWidth = (change?: string) => {
  if (!change) return 0
  const num = parseFloat(change.replace(/[+,]/g, ''))
  // 将变化值映射到0-100%的宽度
  const maxChange = 1000000 // 假设最大变化为100万
  return Math.min(Math.abs(num) / maxChange * 100, 100)
}

const getLatestShares = () => {
  if ((northboundData.value as any)?.summaryData?.latestShares) {
    return (northboundData.value as any).summaryData.latestShares
  }
  return northboundData.value?.totalShares || '0'
}

const getLatestRatio = () => {
  if ((northboundData.value as any)?.summaryData?.latestRatio) {
    return (northboundData.value as any).summaryData.latestRatio
  }
  return northboundData.value?.totalRatio || '0%'
}

const getLatestChangeShares = () => {
  if ((northboundData.value as any)?.summaryData?.latestChangeShares) {
    return (northboundData.value as any).summaryData.latestChangeShares
  }
  return '0'
}

const getLatestStockPrice = () => {
  if ((northboundData.value as any)?.summaryData?.latestStockPrice) {
    return (northboundData.value as any).summaryData.latestStockPrice
  }
  return '0'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getBarHeight = (value: string, allValues: any[]) => {
  if (!value || !allValues.length) return 0
  
  const values = allValues.map(v => parseFloat(v.shares.replace(/[^\d.]/g, '')))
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
.northbound-funds-details {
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

.funds-content {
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

.funds-list {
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

.fund-item {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  align-items: center;
}

.fund-item:last-child {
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

.trend-analysis {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.analysis-header {
  padding: 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.analysis-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.analysis-content {
  padding: 16px;
}

.trend-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 6px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.stat-value.positive {
  color: #67c23a;
}

.stat-value.negative {
  color: #f56c6c;
}

.change-distribution {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fund-name {
  width: 120px;
  font-size: 12px;
  color: #606266;
  text-align: right;
}

.change-bar {
  flex: 1;
  height: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.bar-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.3s ease;
}

.bar-fill.change-positive {
  background: linear-gradient(to right, #67c23a, #85ce61);
}

.bar-fill.change-negative {
  background: linear-gradient(to right, #f56c6c, #f78989);
}

.change-value {
  width: 80px;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
}

.change-value.change-positive {
  color: #67c23a;
}

.change-value.change-negative {
  color: #f56c6c;
}

/* 北向资金持股明细表格样式 */
.funds-table-container {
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
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .list-header,
  .fund-item {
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
  
  .trend-stats {
    flex-direction: column;
    gap: 8px;
  }
  
  .distribution-item {
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }
  
  .fund-name {
    width: auto;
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

