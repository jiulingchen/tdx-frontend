<template>
  <el-card class="institutional-holdings-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          <div class="header-content">
            <h3 class="header-title">机构持股变化</h3>
            <span class="header-subtitle">{{ date }} {{ source }}</span>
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
import {useInstitutionalHoldings} from '@/modules/market/InstitutionalHoldings'
import {DataAnalysis, OfficeBuilding, TrendCharts} from '@element-plus/icons-vue'
import '@/assets/styles/components/Market/InstitutionalHoldings/index.css'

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

<style scoped>
.institutional-holdings-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.institutional-holdings-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 20px;
  color: #909399;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-content .header-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-content .header-subtitle {
  font-size: 12px;
  color: #909399;
}

.header-right {
  display: flex;
  gap: 8px;
}

.importance-tag,
.date-tag {
  height: 22px;
  line-height: 20px;
  border-radius: 4px;
  font-size: 12px;
}

.card-content {
  padding: 20px;
}

.holdings-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.holdings-section {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  background: #ffffff;
}

.holdings-section:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  font-weight: 600;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.section-icon {
  margin-right: 8px;
  font-size: 16px;
  color: #909399;
}

.section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.section-content {
  padding: 16px;
}

/* 表格样式 */
.table-wrapper {
  overflow-x: auto;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.holdings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  background-color: #ffffff;
}

.holdings-table th,
.holdings-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f2f5;
}

.holdings-table th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  white-space: nowrap;
}

.holdings-table th.th-num {
  text-align: right;
}

.holdings-table tbody tr:last-child td {
  border-bottom: none;
}

.holdings-table tbody tr:hover {
  background: #f5f7fa;
}

.holdings-table td.kcol {
  font-weight: 600;
  color: #303133;
}

.holdings-table td.num {
  text-align: right;
  font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
}

.holdings-table td.num-up {
  color: #67c23a;
}

.holdings-table td.num-down {
  color: #f56c6c;
}

.holdings-table td.cell-increase {
  color: #67c23a;
}

.holdings-table td.cell-decrease {
  color: #f56c6c;
}

.holdings-table td.cell-new {
  color: #409eff;
}

.holdings-table td.cell-exit {
  color: #909399;
}

/* 摘要网格 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.summary-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.summary-value.value-positive {
  color: #67c23a;
}

.summary-value.value-negative {
  color: #f56c6c;
}

.summary-value.value-neutral {
  color: #303133;
}

/* 趋势列表 */
.trend-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trend-item {
  padding: 12px 16px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #f5f7fa;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.trend-period {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.trend-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.trend-detail {
  font-size: 12px;
  color: #606266;
  background: #ffffff;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  background: #f5f7fa;
  border-radius: 4px;
  border: 1px dashed #e4e7ed;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 32px;
  color: #c0c4cc;
}

.empty-title {
  margin: 0;
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}

.empty-description {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    padding: 14px 16px;
    gap: 12px;
  }

  .header-content .header-title {
    font-size: 15px;
  }

  .header-icon {
    font-size: 18px;
    padding: 5px;
  }

  .header-right {
    gap: 6px;
  }

  .importance-tag,
  .date-tag {
    height: 20px;
    line-height: 18px;
    font-size: 11px;
  }

  .card-content {
    padding: 16px;
  }

  .holdings-sections {
    gap: 16px;
  }

  .section-header {
    padding: 10px 14px;
  }

  .section-icon {
    font-size: 14px;
  }

  .section-title {
    font-size: 13px;
  }

  .section-content {
    padding: 14px;
  }

  .table-wrapper {
    border-radius: 4px;
  }

  .holdings-table th,
  .holdings-table td {
    padding: 10px 12px;
  }

  .holdings-table {
    font-size: 12px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .summary-item {
    padding: 10px 14px;
  }

  .summary-label {
    font-size: 12px;
    margin-bottom: 6px;
  }

  .summary-value {
    font-size: 14px;
  }

  .trend-list {
    gap: 10px;
  }

  .trend-item {
    padding: 10px 14px;
  }

  .trend-header {
    margin-bottom: 6px;
  }

  .trend-period {
    font-size: 13px;
  }

  .trend-detail {
    font-size: 11px;
    padding: 3px 6px;
  }

  .empty-state {
    padding: 30px 16px;
  }

  .empty-icon {
    font-size: 28px;
  }

  .empty-title {
    font-size: 15px;
  }

  .empty-description {
    font-size: 13px;
  }
}
</style>
