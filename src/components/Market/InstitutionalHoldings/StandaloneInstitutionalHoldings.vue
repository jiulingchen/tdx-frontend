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
          <el-tag type="danger" size="small" class="importance-tag">高优先级</el-tag>
          <el-tag type="info" size="small" class="date-tag">{{ currentDate }}</el-tag>
        </div>
      </div>
    </template>
    
    <div class="card-content">
      <div class="holdings-sections">
        <!-- 机构持股表格 -->
        <div class="holdings-section">
          <div class="section-header">
            <el-icon class="section-icon"><TrendCharts /></el-icon>
            <h4 class="section-title">机构持股数据</h4>
          </div>
          <div class="section-content">
            <div class="table-wrapper">
              <table class="holdings-table">
                <thead>
                  <tr>
                    <th v-for="(header, i) in tableData.headers" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, r) in tableData.rows" :key="r">
                    <td v-for="(cell, c) in row" :key="c" :class="getCellClass(c, cell)">
                      {{ cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 机构持股摘要信息 -->
        <div class="holdings-section">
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
        <div class="holdings-section">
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

        <!-- 原文内容 -->
        <div class="holdings-section">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">原文内容</h4>
            <el-button 
              link 
              type="primary" 
              size="small" 
              @click="toggleOriginal"
              class="toggle-button"
            >
              {{ isOriginalOpen ? '收起' : '展开' }}
            </el-button>
          </div>
          <div v-if="isOriginalOpen" class="section-content">
            <div class="original-content">{{ originalContent }}</div>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { OfficeBuilding, TrendCharts, DataAnalysis, Document } from '@element-plus/icons-vue'

// 状态管理
const isOriginalOpen = ref(false)
const currentDate = new Date().toISOString().split('T')[0]

// 模拟数据
const tableData = {
  headers: ['指标', '2025-06-30', '2025-03-31', '2024-12-31', '2024-09-30', '2024-06-30', '2024-03-31'],
  rows: [
    ['机构数量(家)', '1670', '1199', '1680', '1247', '1900', '1525'],
    ['累计持有(股)', '9.4747亿', '9.5294亿', '9.5972亿', '9.6737亿', '9.5626亿', '9.6513亿'],
    ['较上期变化(股)', '-547.0389万', '-677.5206万', '-764.9209万', '+1110.2682万', '-886.8924万', '-835.8592万'],
    ['累计持仓比例', '75.42%', '75.86%', '76.40%', '77.01%', '76.12%', '76.83%'],
    ['基金持股(股)', '9211.1693万', '9065.0256万', '9417.6755万', '9256.9152万', '8464.4055万', '8685.659万'],
    ['基金持仓比例', '7.33%', '7.22%', '7.50%', '7.37%', '6.74%', '6.91%']
  ]
}

const summaryData = [
  {
    label: '机构数量变化',
    value: '+471',
    type: 'positive'
  },
  {
    label: '最新持仓比例',
    value: '75.42%',
    type: 'neutral'
  },
  {
    label: '较上期变化',
    value: '-547.0389万',
    type: 'negative'
  }
]

const trendData = [
  {
    period: '2025-06-30',
    change: '减少',
    details: [
      '机构数量增加471家',
      '持仓比例下降0.44%',
      '持股数量减少547.0389万'
    ]
  }
]

const originalContent = `报告日期                  2025-06-30    2025-03-31    2024-12-31    2024-09-30    2024-06-30    2024-03-31

机构数量(家)                    1670          1199          1680          1247          1900          1525

累计持有(股)                9.4747亿      9.5294亿      9.5972亿      9.6737亿      9.5626亿      9.6513亿

较上期变化(股)           -547.0389万   -677.5206万   -764.9209万   +1110.2682万   -886.8924万   -835.8592万

累计持仓比例                  75.42%        75.86%        76.40%        77.01%        76.12%        76.83%

基金持股(股)             9211.1693万   9065.0256万   9417.6755万   9256.9152万   8464.4055万    8685.659万

基金持仓比例                   7.33%         7.22%         7.50%         7.37%         6.74%         6.91%

注：以上数据取自基金持股和公司十大流通股东，季度数据未包含基金持股明细最近一期数据可能因为基金投资组合或公司定期报告未披露完毕，导致汇总数据不够完整。`

// 单元格样式分类
const getCellClass = (colIndex: number, cell: any) => {
  const s = String(cell).trim()
  if (colIndex === 0) return 'kcol'
  
  // 数值列的样式
  if (colIndex > 0) {
    // 负数样式
    if (s.startsWith('-')) return 'num num-down'
    // 正数样式
    if (s.startsWith('+')) return 'num num-up'
    // 百分比样式
    if (s.endsWith('%')) return 'num'
    // 亿、万单位样式
    if (s.endsWith('亿') || s.endsWith('万')) return 'num'
  }
  
  return ''
}

// 摘要值样式
const getValueClass = (value: string) => {
  const s = String(value).trim()
  if (s.startsWith('+')) return 'value-positive'
  if (s.startsWith('-')) return 'value-negative'
  return 'value-neutral'
}

// 趋势类型
const getTrendType = (change: string) => {
  const s = String(change).trim()
  if (s.includes('增加') || s.includes('上升') || s.startsWith('+')) return 'success'
  if (s.includes('减少') || s.includes('下降') || s.startsWith('-')) return 'danger'
  return 'info'
}

// 原文折叠开关
const toggleOriginal = () => {
  isOriginalOpen.value = !isOriginalOpen.value
}
</script>

<style scoped>
.institutional-holdings-card {
  width: 100%;
  border: none;
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
}

.header-content .header-title {
  margin: 0;
  font-size: 18px;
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
  height: 20px;
  line-height: 18px;
}

.card-content {
  padding: 20px;
}

.holdings-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.holdings-section {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.3s ease;
}

.holdings-section:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}

.section-icon {
  margin-right: 8px;
  font-size: 16px;
  color: #409eff;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  flex: 1;
}

.toggle-button {
  padding: 0;
}

.section-content {
  padding: 16px;
}

/* 表格样式 */
.table-wrapper {
  overflow-x: auto;
}

.holdings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.holdings-table th,
.holdings-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #ebeef5;
}

.holdings-table th {
  background-color: #f5f7fa;
  font-weight: 500;
  color: #606266;
  white-space: nowrap;
}

.holdings-table th.th-num {
  text-align: right;
}

.holdings-table td.kcol {
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
}

.holdings-table td.num {
  text-align: right;
  font-family: 'Monaco', 'Consolas', monospace;
}

.holdings-table td.num-up {
  color: #f56c6c;
  font-weight: 500;
}

.holdings-table td.num-down {
  color: #67c23a;
  font-weight: 500;
}

.holdings-table td.cell-increase {
  color: #f56c6c;
}

.holdings-table td.cell-decrease {
  color: #67c23a;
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
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.summary-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.summary-value {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.summary-value.value-positive {
  color: #f56c6c;
}

.summary-value.value-negative {
  color: #67c23a;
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
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.trend-period {
  font-weight: 500;
  color: #303133;
}

.trend-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.trend-detail {
  font-size: 12px;
  color: #606266;
  background-color: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
}

/* 原文内容 */
.original-content {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  color: #606266;
}

/* 空状态 */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 4px;
}

.empty-content {
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.empty-title {
  margin: 0 0 8px;
  font-size: 16px;
  color: #909399;
}

.empty-description {
  margin: 0;
  font-size: 14px;
  color: #c0c4cc;
}
</style>