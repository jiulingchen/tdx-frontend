<template>
  <div class="report-summary-container">
    <div class="summary-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Document /></el-icon>
        <div class="header-content">
          <h3 class="header-title">报表摘要</h3>
          <span class="header-subtitle">Report Summary</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div v-show="!isCollapsed" class="summary-content">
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
import { ref, watch, onMounted } from 'vue'
import { Document, Calendar, ScaleToOriginal, TrendCharts, Money, Clock, ArrowDown } from '@element-plus/icons-vue'
// 使用动态导入获取 composable，避免直接依赖
let useReportSummary: any = null
let ReportSummary: any = null

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const [reportSummaryModule, financialDataParserModule] = await Promise.all([
    import('@/modules/market/reportSummary').catch(() => null),
    import('@/modules/market/utils/financialDataParser').catch(() => null)
  ])
  
  if (reportSummaryModule?.useReportSummary) {
    useReportSummary = reportSummaryModule.useReportSummary
  }
  
  if (financialDataParserModule) {
    ReportSummary = financialDataParserModule.ReportSummary
  }
})

interface Props {
  loading?: boolean
  summary?: ReportSummary
}

const props = defineProps<Props>()

// 使用 composable（使用可选链，避免未初始化时出错）
const reportSummaryResult = ref<any>(null)

// 初始化 composable 结果
onMounted(async () => {
  if (useReportSummary) {
    reportSummaryResult.value = useReportSummary()
  }
})

const {
  getAnnualData,
  getQuarterlyData,
  getAnnualDates,
  getQuarterlyDates,
  formatDateDisplay,
  getDateQuarter,
  getValueClass,
  formatNumber
} = reportSummaryResult.value || {
  getAnnualData: () => [],
  getQuarterlyData: () => [],
  getAnnualDates: () => [],
  getQuarterlyDates: () => [],
  formatDateDisplay: () => '',
  getDateQuarter: () => '',
  getValueClass: () => '',
  formatNumber: () => ''
}

// 折叠状态
const isCollapsed = ref(true)

// 切换折叠
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化
watch(() => props.summary, (newSummary) => {
  const hasData = newSummary && (
    newSummary.reportDate ||
    (newSummary.balanceSheet && newSummary.balanceSheet.length > 0) ||
    (newSummary.incomeStatement && newSummary.incomeStatement.length > 0) ||
    (newSummary.cashFlowStatement && newSummary.cashFlowStatement.length > 0)
  )
  
  isCollapsed.value = !hasData
}, { immediate: true })
</script>

<style scoped>
.report-summary-container {
  background: #ffffff;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.report-summary-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.summary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.summary-header:hover {
  background: rgba(240, 247, 255, 0.9);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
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