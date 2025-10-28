<template>
  <div class="institutional-holdings-details">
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
        <!-- 表格视图 -->
        <div class="table-view">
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
                v-if="hasDetailsTableData"
                v-for="(row, index) in detailsRows" 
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
import { Close } from '@element-plus/icons-vue'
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
const selectedInstitution = ref<any>(null)

// 类型守卫 - 检查是否是明细表格数据
const isDetailsTableData = (data: any): data is { headers: string[]; rows: any[][] } => {
  return data && 'rows' in data && Array.isArray(data.rows)
}

// 计算属性
const hasData = computed(() => {
  return props.data && (
    (props.data.institutions && props.data.institutions.length > 0) ||
    (props.data.summaryData && isDetailsTableData(props.data.summaryData) && props.data.summaryData.rows?.length > 0)
  )
})

const institutionalData = computed(() => props.data)

// 检查是否有明细表格数据
const hasDetailsTableData = computed(() => {
  return institutionalData.value?.summaryData && isDetailsTableData(institutionalData.value.summaryData)
})

// 获取明细表格的行数据
const detailsRows = computed(() => {
  if (institutionalData.value?.summaryData && isDetailsTableData(institutionalData.value.summaryData)) {
    return institutionalData.value.summaryData.rows
  }
  return []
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
</script>

<style scoped>
.institutional-holdings-details {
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

.holdings-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>

