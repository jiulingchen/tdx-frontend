<template>
  <div class="business-investment-section">
    <div class="section-header">
      <h3 class="section-title">经营投资</h3>
    </div>

    <!-- 年报/半年报经营情况评述 -->
    <div v-if="businessReports && businessReports.length > 0" class="business-reports">
      <div 
        v-for="(report, index) in businessReports" 
        :key="index"
        class="report-card"
      >
        <div class="report-header">
          <h4 class="report-period">{{ report.period }}</h4>
        </div>

        <!-- 关键指标 -->
        <div v-if="report.keyMetrics && report.keyMetrics.length > 0" class="key-metrics">
          <h5 class="metrics-title">关键指标</h5>
          <div class="metrics-grid">
            <div 
              v-for="(metric, metricIndex) in report.keyMetrics" 
              :key="metricIndex"
              class="metric-item"
            >
              <div class="metric-name">{{ metric.name }}</div>
              <div class="metric-value">
                <span class="value">{{ metric.value }}</span>
                <span v-if="metric.unit" class="unit">{{ metric.unit }}</span>
              </div>
              <div v-if="metric.change" class="metric-change">
                <span :class="getChangeClass(metric.change)">{{ metric.change }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 总体经营情况 -->
        <div v-if="report.overallSituation" class="overall-situation">
          <h5 class="subsection-title">总体经营情况</h5>
          <div class="content-text">{{ report.overallSituation }}</div>
        </div>

        <!-- 未来展望 -->
        <div v-if="report.outlook" class="outlook">
          <h5 class="subsection-title">未来展望</h5>
          <div class="content-text">{{ report.outlook }}</div>
        </div>
      </div>
    </div>

    <!-- 传统投资项目信息 -->
    <div v-else-if="investmentProjects && investmentProjects.length > 0" class="investment-projects">
      <h4 class="subsection-title">投资项目</h4>
      <div class="projects-table">
        <div class="table-header">
          <div class="header-cell">项目名称</div>
          <div class="header-cell">投资金额</div>
          <div class="header-cell">投资进度</div>
          <div class="header-cell">预期回报</div>
        </div>
        <div 
          v-for="(project, index) in investmentProjects" 
          :key="index"
          class="table-row"
        >
          <div class="cell">{{ project.project }}</div>
          <div class="cell">{{ project.amount }}</div>
          <div class="cell">{{ project.progress }}</div>
          <div class="cell">{{ project.return }}</div>
        </div>
      </div>
    </div>

    <!-- 投资策略 -->
    <div v-if="investmentStrategy" class="investment-strategy">
      <h4 class="subsection-title">投资策略</h4>
      <div class="content-text">{{ investmentStrategy }}</div>
    </div>

    <!-- 风险评估 -->
    <div v-if="riskAssessment" class="risk-assessment">
      <h4 class="subsection-title">风险评估</h4>
      <div class="content-text">{{ riskAssessment }}</div>
    </div>

    <!-- 未来规划 -->
    <div v-if="futurePlans" class="future-plans">
      <h4 class="subsection-title">未来规划</h4>
      <div class="content-text">{{ futurePlans }}</div>
    </div>

    <!-- 无数据提示 -->
    <div v-if="!hasData" class="no-data">
      <div class="no-data-icon">📊</div>
      <div class="no-data-text">暂无经营投资数据</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { BusinessInvestmentData } from '@/modules/market/types/businessAnalysisTypes'

interface Props {
  data: BusinessInvestmentData | null
}

const props = defineProps<Props>()

// 计算属性
const businessReports = computed(() => props.data?.businessReports)
const investmentProjects = computed(() => props.data?.investmentProjects)
const investmentStrategy = computed(() => props.data?.investmentStrategy)
const riskAssessment = computed(() => props.data?.riskAssessment)
const futurePlans = computed(() => props.data?.futurePlans)

const hasData = computed(() => {
  return (businessReports.value && businessReports.value.length > 0) ||
         (investmentProjects.value && investmentProjects.value.length > 0) ||
         investmentStrategy.value ||
         riskAssessment.value ||
         futurePlans.value
})

// 获取变化趋势的样式类
const getChangeClass = (change: string) => {
  if (change.includes('增长') || change.includes('上升') || change.includes('提升')) {
    return 'change-positive'
  } else if (change.includes('下降') || change.includes('降低') || change.includes('减少')) {
    return 'change-negative'
  }
  return 'change-neutral'
}
</script>

<style scoped>
.business-investment-section {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  margin-bottom: 20px;
  border-bottom: 2px solid #e8f4fd;
  padding-bottom: 10px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a365d;
  margin: 0;
}

/* 经营报告样式 */
.business-reports {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
  background: #f8fafc;
}

.report-header {
  margin-bottom: 16px;
}

.report-period {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
  margin: 0;
  padding: 8px 12px;
  background: #e6fffa;
  border-radius: 6px;
  display: inline-block;
}

/* 关键指标样式 */
.key-metrics {
  margin-bottom: 20px;
}

.metrics-title {
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
  margin: 0 0 12px 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.metric-item {
  background: #fff;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.metric-name {
  font-size: 12px;
  color: #718096;
  margin-bottom: 4px;
}

.metric-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 4px;
}

.value {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.unit {
  font-size: 12px;
  color: #718096;
}

.metric-change {
  font-size: 12px;
}

.change-positive {
  color: #38a169;
}

.change-negative {
  color: #e53e3e;
}

.change-neutral {
  color: #718096;
}

/* 内容文本样式 */
.subsection-title {
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
  margin: 0 0 8px 0;
}

.content-text {
  font-size: 14px;
  line-height: 1.6;
  color: #2d3748;
  text-align: justify;
}

.overall-situation,
.outlook,
.investment-strategy,
.risk-assessment,
.future-plans {
  margin-bottom: 16px;
}

/* 投资项目表格样式 */
.investment-projects {
  margin-bottom: 20px;
}

.projects-table {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  background: #f7fafc;
  border-bottom: 1px solid #e2e8f0;
}

.header-cell {
  padding: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
  text-align: center;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  border-bottom: 1px solid #e2e8f0;
}

.table-row:last-child {
  border-bottom: none;
}

.cell {
  padding: 12px;
  font-size: 14px;
  color: #2d3748;
  text-align: center;
  border-right: 1px solid #e2e8f0;
}

.cell:last-child {
  border-right: none;
}

/* 无数据样式 */
.no-data {
  text-align: center;
  padding: 40px 20px;
  color: #718096;
}

.no-data-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.no-data-text {
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .business-investment-section {
    padding: 16px;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
  }
  
  .header-cell,
  .cell {
    text-align: left;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
  
  .header-cell:last-child,
  .cell:last-child {
    border-bottom: none;
  }
}
</style>