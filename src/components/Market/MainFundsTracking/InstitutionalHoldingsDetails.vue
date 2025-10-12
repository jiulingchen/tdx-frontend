<template>
  <div class="institutional-holdings-details">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><OfficeBuilding /></el-icon>
        <div class="header-content">
          <h3 class="header-title">机构持股明细</h3>
          <span class="header-subtitle">Institutional Holdings Details</span>
        </div>
      </div>
      <div class="header-actions">
        <el-button size="small" @click="toggleViewMode">
          {{ viewMode === 'table' ? '卡片视图' : '表格视图' }}
        </el-button>
        <el-button size="small" @click="exportData">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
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
        <el-empty description="暂无机构持股明细数据" />
      </div>
      
      <div v-else class="holdings-content">
        <!-- 统计概览 -->
        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ institutionalData?.institutions?.length || 0 }}</div>
              <div class="stat-label">机构总数</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" :class="getTrendClass(institutionalData?.institutionalTrend)">
                {{ institutionalData?.institutionalTrend || '未知' }}
              </div>
              <div class="stat-label">整体趋势</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><PieChart /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ institutionalData?.totalInstitutionalRatio || '0%' }}</div>
              <div class="stat-label">总持股比例</div>
            </div>
          </div>
        </div>
        
        <!-- 表格视图 -->
        <div v-if="viewMode === 'table'" class="table-view">
          <div class="table-container">
            <div class="table-header">
              <span class="header-item">机构名称</span>
              <span class="header-item">持股数量</span>
              <span class="header-item">持股比例</span>
              <span class="header-item">变化</span>
              <span class="header-item">变化率</span>
              <span class="header-item">持股市值</span>
            </div>
            <div class="table-body">
              <!-- 如果有summaryData，优先显示summaryData -->
              <div 
                v-if="institutionalData?.summaryData?.rows"
                v-for="(row, index) in institutionalData.summaryData.rows" 
                :key="index"
                class="table-row"
                @click="selectSummaryRow(row, index)"
                :class="{ 'selected': selectedInstitution?.index === index }"
              >
                <span class="row-name">{{ row[0] }}</span>
                <span class="row-shares">{{ row[1] }}</span>
                <span class="row-ratio">{{ row[2] }}</span>
                <span class="row-change" :class="getChangeClass(row[4])">
                  {{ row[4] }}
                </span>
                <span class="row-change-ratio">{{ row[3] }}</span>
                <span class="row-value">-</span>
              </div>
              
              <!-- 否则显示institutions数据 -->
              <div 
                v-else-if="institutionalData?.institutions"
                v-for="institution in institutionalData.institutions" 
                :key="institution.name"
                class="table-row"
                @click="selectInstitution(institution)"
                :class="{ 'selected': selectedInstitution?.name === institution.name }"
              >
                <span class="row-name">{{ institution.name }}</span>
                <span class="row-shares">{{ formatNumber(institution.shares) }}</span>
                <span class="row-ratio">{{ institution.ratio }}</span>
                <span class="row-change" :class="getChangeClass(institution.change)">
                  {{ formatChange(institution.change) }}
                </span>
                <span class="row-change-ratio" :class="getChangeClass(institution.changeRatio)">
                  {{ institution.changeRatio }}
                </span>
                <span class="row-value">{{ formatNumber(institution.marketValue) }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 卡片视图 -->
        <div v-else class="card-view">
          <div class="cards-grid">
            <div 
              v-for="institution in institutionalData?.institutions" 
              :key="institution.name"
              class="institution-card"
              @click="selectInstitution(institution)"
              :class="{ 'selected': selectedInstitution?.name === institution.name }"
            >
              <div class="card-header">
                <div class="institution-name">{{ institution.name }}</div>
                <div class="institution-ratio">{{ institution.ratio }}</div>
              </div>
              <div class="card-content">
                <div class="content-row">
                  <span class="row-label">持股数量：</span>
                  <span class="row-value">{{ formatNumber(institution.shares) }}</span>
                </div>
                <div class="content-row">
                  <span class="row-label">持股市值：</span>
                  <span class="row-value">{{ formatNumber(institution.marketValue) }}</span>
                </div>
                <div class="content-row">
                  <span class="row-label">变化：</span>
                  <span class="row-value" :class="getChangeClass(institution.change)">
                    {{ formatChange(institution.change) }}
                  </span>
                </div>
                <div class="content-row">
                  <span class="row-label">变化率：</span>
                  <span class="row-value" :class="getChangeClass(institution.changeRatio)">
                    {{ institution.changeRatio }}
                  </span>
                </div>
              </div>
              <div class="card-footer">
                <div class="change-indicator" :class="getChangeClass(institution.change)">
                  <el-icon>
                    <component :is="getChangeIcon(institution.change)" />
                  </el-icon>
                  <span>{{ getChangeText(institution.change) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 选中机构详情 -->
        <div v-if="selectedInstitution" class="institution-detail">
          <div class="detail-header">
            <h4>{{ selectedInstitution.name }} - 详细信息</h4>
            <el-button size="small" @click="selectedInstitution = null">
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          <div class="detail-content">
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">持股数量</span>
                <span class="detail-value">{{ formatNumber(selectedInstitution.shares) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">持股比例</span>
                <span class="detail-value">{{ selectedInstitution.ratio }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">持股市值</span>
                <span class="detail-value">{{ formatNumber(selectedInstitution.marketValue) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">持股变化</span>
                <span class="detail-value" :class="getChangeClass(selectedInstitution.change)">
                  {{ formatChange(selectedInstitution.change) }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">变化率</span>
                <span class="detail-value" :class="getChangeClass(selectedInstitution.changeRatio)">
                  {{ selectedInstitution.changeRatio }}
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
import { computed, ref } from 'vue'
import { OfficeBuilding, TrendCharts, PieChart, Download, Close, ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue'
import type { InstitutionalHoldingsData } from '../../../modules/market/types/mainFundsTrackingTypes'

// Props
interface Props {
  data?: InstitutionalHoldingsData | null
  loading?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: null,
  loading: false,
  error: ''
})

// 响应式数据
const viewMode = ref<'table' | 'card'>('table')
const selectedInstitution = ref<any>(null)

// 计算属性
const hasData = computed(() => {
  return props.data && (
    (props.data.institutions && props.data.institutions.length > 0) ||
    (props.data as any)?.summaryData?.rows?.length > 0
  )
})

const institutionalData = computed(() => props.data)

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

const getChangeIcon = (change?: string) => {
  if (!change) return Minus
  if (change.startsWith('+')) return ArrowUp
  if (change.startsWith('-')) return ArrowDown
  return Minus
}

const getChangeText = (change?: string) => {
  if (!change) return '持平'
  if (change.startsWith('+')) return '增持'
  if (change.startsWith('-')) return '减持'
  return '持平'
}

const selectInstitution = (institution: any) => {
  selectedInstitution.value = institution
}

const selectSummaryRow = (row: any[], index: number) => {
  selectedInstitution.value = {
    name: row[0],
    shares: row[1],
    ratio: row[2],
    change: row[4],
    changeRatio: row[3],
    marketValue: '-',
    index: index
  }
}

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'table' ? 'card' : 'table'
}

const exportData = () => {
  // 导出功能实现
  // TODO: 实现数据导出功能
}
</script>

<style scoped>
.institutional-holdings-details {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.header-actions {
  display: flex;
  gap: 8px;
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

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fafafa;
}

.stat-icon {
  font-size: 24px;
  color: #409eff;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.stat-value.trend-positive {
  color: #67c23a;
}

.stat-value.trend-negative {
  color: #f56c6c;
}

.stat-label {
  font-size: 12px;
  color: #606266;
}

.table-view {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.table-container {
  max-height: 400px;
  overflow-y: auto;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-size: 12px;
  font-weight: 600;
  color: #606266;
  position: sticky;
  top: 0;
  z-index: 1;
}

.header-item {
  text-align: center;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.table-row:hover {
  background: #f5f7fa;
}

.table-row.selected {
  background: #e6f7ff;
  border-color: #409eff;
}

.table-row:last-child {
  border-bottom: none;
}

.row-name {
  font-weight: 500;
  color: #303133;
  text-align: left;
}

.row-shares,
.row-ratio,
.row-value {
  text-align: center;
  color: #606266;
}

.row-change,
.row-change-ratio {
  text-align: center;
  font-weight: 500;
}

.row-change.change-positive,
.row-change-ratio.change-positive {
  color: #67c23a;
}

.row-change.change-negative,
.row-change-ratio.change-negative {
  color: #f56c6c;
}

.card-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.institution-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.institution-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.institution-card.selected {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.institution-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.institution-ratio {
  font-size: 14px;
  font-weight: 500;
  color: #409eff;
}

.card-content {
  padding: 16px;
}

.content-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.content-row:last-child {
  margin-bottom: 0;
}

.row-label {
  font-size: 14px;
  color: #606266;
}

.row-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.row-value.change-positive {
  color: #67c23a;
}

.row-value.change-negative {
  color: #f56c6c;
}

.card-footer {
  padding: 12px 16px;
  background: #fafafa;
  border-top: 1px solid #e4e7ed;
}

.change-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.change-indicator.change-positive {
  color: #67c23a;
}

.change-indicator.change-negative {
  color: #f56c6c;
}

.institution-detail {
  border: 1px solid #409eff;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f9ff;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #409eff;
  color: white;
}

.detail-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.detail-content {
  padding: 16px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #606266;
}

.detail-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.detail-value.change-positive {
  color: #67c23a;
}

.detail-value.change-negative {
  color: #f56c6c;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  
  .header-item,
  .row-name,
  .row-shares,
  .row-ratio,
  .row-change,
  .row-change-ratio,
  .row-value {
    text-align: left;
  }
  
  .cards-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>

