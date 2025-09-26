<script setup lang="ts">
import {useRiskWarning} from '@/modules/market/RiskWarning'
import {List, TrendCharts, Warning} from '@element-plus/icons-vue'

interface RiskWarningProps {
  data?: object | null
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

const props = withDefaults(defineProps<RiskWarningProps>(), {
  data: null,
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

const {
  // 计算属性
  parsedData,
  riskContent,
  riskCategories,
  riskIndicators,
  indicatorHeaders,
  riskReminders,
  hasAnyData,

  // 方法
  getImportanceType,
  getImportanceText,
  formatDate,
  getCategoryIcon,
  getCategoryType,
  getRiskLevelType,
  getReminderType,
  isNumeric,
  classifyNumeric,
  getRiskCellClass
} = useRiskWarning(props)
</script>

<template>
  <div class="risk-warning-container">
    <!-- 风险预警卡片 -->
    <el-card
      v-if="hasAnyData"
      class="risk-warning-card"
      :class="{ 'has-data': hasAnyData }"
    >
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Warning /></el-icon>
            <div class="header-content">
              <h3 class="header-title">风险预警</h3>
              <span class="header-subtitle">{{ date }} {{ source }}</span>
            </div>
          </div>
          <div class="header-right">
            <el-tag
              :type="getImportanceType(importance)"
              size="small"
              effect="dark"
            >
              {{ getImportanceText(importance) }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="card-content">
        <div class="risk-sections">
          <!-- 风险分类 -->
          <div class="risk-section" v-if="riskCategories && riskCategories.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><List /></el-icon>
              <h4 class="section-title">风险分类</h4>
            </div>
            <div class="section-content">
              <div class="risk-categories">
                <div
                  v-for="(category, i) in riskCategories"
                  :key="i"
                  class="risk-category-item"
                  :class="`risk-level-${category.level}`"
                >
                  <div class="category-header">
                    <span class="category-icon">{{ getCategoryIcon(category.type) }}</span>
                    <span class="category-name">{{ category.name }}</span>
                    <el-tag :type="getRiskLevelType(category.level)" size="small">{{ category.level === 'high' ? '高风险' : category.level === 'medium' ? '中风险' : '低风险' }}</el-tag>
                  </div>
                  <div class="category-description">{{ category.description }}</div>
                  <div v-if="category.details && category.details.length > 0" class="category-details">
                    <div v-for="(detail, d) in category.details" :key="d" class="detail-item">
                      <span class="detail-icon">•</span>
                      <span class="detail-text">{{ detail }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 风险指标表格 -->
          <div class="risk-section" v-if="riskIndicators && riskIndicators.length > 0">
            <div class="section-header">
              <el-icon class="section-icon"><TrendCharts /></el-icon>
              <h4 class="section-title">风险指标</h4>
            </div>
            <div class="section-content">
              <div class="table-wrapper">
                <table class="risk-indicators-table">
                  <thead>
                    <tr>
                      <th v-for="(header, i) in indicatorHeaders" :key="i" :class="{ 'th-num': i > 0 }">{{ header }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, r) in riskIndicators" :key="r">
                      <td v-for="(cell, c) in row" :key="c" :class="[
                        c === 0 ? 'kcol' : '',
                        isNumeric(cell) ? classifyNumeric(cell) : '',
                        getRiskCellClass(c, cell)
                      ]">
                        {{ row[c] || cell }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-card
      v-else
      class="risk-warning-card"
    >
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Warning /></el-icon>
            <div class="header-content">
              <h3 class="header-title">风险预警</h3>
            </div>
          </div>
          <div class="header-right">
            <el-tag
              :type="getImportanceType(importance)"
              size="small"
              effect="dark"
            >
              {{ getImportanceText(importance) }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="card-content">
        <div class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><Warning /></el-icon>
            <div>
              <h4 class="empty-title">暂无风险数据</h4>
              <p class="empty-description">当前未检测到相关风险信息，系统处于正常状态</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
/* 风险预警组件样式 */

.risk-warning-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.risk-warning-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* 卡片头部样式 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  color: #f56c6c;
  background: #fef0f0;
  padding: 6px;
  border-radius: 4px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.importance-tag,
.date-tag {
  font-size: 12px;
  height: 22px;
  line-height: 20px;
  border-radius: 4px;
}

/* 卡片内容样式 */
.card-content {
  padding: 20px;
}

.risk-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.risk-section {
  background: #fafbfc;
  border-radius: 6px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.risk-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

/* 章节头部样式 */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #f56c6c;
  margin-right: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.section-actions {
  display: flex;
  gap: 8px;
}

/* 风险内容 */
.risk-content {
  background: #ffffff;
  border: 1px solid #fbc4c4;
  border-left: 3px solid #f56c6c;
  border-radius: 4px;
  padding: 16px;
  white-space: pre-wrap;
  line-height: 1.6;
  color: #f56c6c;
  font-weight: 500;
}

/* 风险分类 */
.risk-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.risk-category-item {
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.risk-category-item:hover {
  border-color: #f56c6c;
}

.risk-category-item.risk-level-high {
  border-left: 3px solid #f56c6c;
}

.risk-category-item.risk-level-medium {
  border-left: 3px solid #e6a23c;
}

.risk-category-item.risk-level-low {
  border-left: 3px solid #67c23a;
}

.risk-category-item .category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.risk-category-item .category-icon {
  font-size: 16px;
}

.risk-category-item .category-name {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
  flex: 1;
}

.risk-category-item .category-description {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 12px;
  font-weight: 400;
  font-size: 13px;
}

.risk-category-item .category-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 16px;
}

.risk-category-item .detail-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.risk-category-item .detail-icon {
  color: #f56c6c;
  font-weight: bold;
  line-height: 1.6;
  font-size: 14px;
}

.risk-category-item .detail-text {
  color: #606266;
  line-height: 1.6;
  flex: 1;
  font-size: 13px;
}

/* 风险指标表格 */
.table-wrapper {
  overflow-x: auto;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  background: #ffffff;
}

.risk-indicators-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 500px;
}

.risk-indicators-table thead th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  text-align: left;
  padding: 12px 16px;
  border-bottom: 2px solid #e4e7ed;
}

.risk-indicators-table thead th.th-num {
  text-align: right;
}

.risk-indicators-table tbody td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f2f5;
  color: #606266;
  transition: all 0.2s ease;
}

.risk-indicators-table tbody td.kcol {
  font-weight: 600;
  color: #303133;
  background-color: #fef0f0;
}

.risk-indicators-table tbody tr:last-child td {
  border-bottom: none;
}

.risk-indicators-table tbody tr:nth-child(even) {
  background: #fafbfc;
}

.risk-indicators-table tbody tr:hover {
  background: #f5f7fa;
}

.risk-indicators-table .num-up {
  color: #67c23a;
  font-weight: 600;
}

.risk-indicators-table .num-down {
  color: #f56c6c;
  font-weight: 600;
}

.risk-indicators-table .cell-high-risk {
  color: #f56c6c;
  font-weight: 600;
  background-color: #fef0f0;
}

.risk-indicators-table .cell-medium-risk {
  color: #e6a23c;
  font-weight: 600;
  background-color: #fdf6ec;
}

.risk-indicators-table .cell-low-risk {
  color: #67c23a;
  font-weight: 600;
  background-color: #f0f9eb;
}

/* 风险摘要 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.summary-item:hover {
  border-color: #e4e7ed;
}

.summary-label {
  font-size: 13px;
  color: #606266;
  font-weight: 400;
}

.summary-value {
  font-weight: 600;
  font-size: 13px;
  color: #303133;
}

.value-high-risk {
  color: #f56c6c;
}

.value-medium-risk {
  color: #e6a23c;
}

.value-low-risk {
  color: #67c23a;
}

.value-neutral {
  color: #303133;
}

/* 风险提醒 */
.reminders-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.reminder-item {
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.reminder-item:hover {
  border-color: #f56c6c;
}

.reminder-item.reminder-severity-high {
  border-left: 3px solid #f56c6c;
}

.reminder-item.reminder-severity-medium {
  border-left: 3px solid #e6a23c;
}

.reminder-item.reminder-severity-low {
  border-left: 3px solid #67c23a;
}

.reminder-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.reminder-icon {
  font-size: 16px;
}

.reminder-title {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
  flex: 1;
}

.reminder-content {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 12px;
  font-weight: 400;
  font-size: 13px;
}

.reminder-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.action-item {
  font-size: 12px;
  color: #409eff;
  padding: 4px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  font-weight: 500;
}

.original-content {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  padding: 16px;
  border-radius: 4px;
  white-space: pre-wrap;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #495057;
  max-height: 300px;
  overflow-y: auto;
}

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
  gap: 16px;
}

.empty-icon {
  font-size: 32px;
  color: #c0c4cc;
}

.empty-title {
  color: #606266;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.empty-description {
  color: #909399;
  margin: 0;
  font-size: 13px;
  max-width: 280px;
  line-height: 1.5;
}

/* 通用样式 */
.kcol {
  font-weight: 600;
  color: #303133;
}

.num, .th-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .risk-warning-card {
    border-radius: 6px;
    margin-bottom: 16px;
  }

  .card-header {
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-right {
    align-self: flex-end;
  }

  .header-title {
    font-size: 15px;
  }

  .header-subtitle {
    font-size: 11px;
  }

  .header-icon {
    padding: 6px;
    font-size: 18px;
  }

  .importance-tag,
  .date-tag {
    padding: 0 10px;
    font-size: 11px;
    height: 22px;
    line-height: 20px;
  }

  .card-content {
    padding: 16px;
  }

  .risk-sections {
    gap: 16px;
  }

  .risk-section {
    padding: 14px;
  }

  .section-header {
    margin-bottom: 10px;
    padding-bottom: 6px;
  }

  .section-title {
    font-size: 13px;
  }

  .section-content {
    font-size: 13px;
  }

  .risk-categories {
    gap: 12px;
    grid-template-columns: 1fr;
  }

  .risk-category-item {
    padding: 14px;
  }

  .category-header {
    gap: 6px;
    margin-bottom: 10px;
  }

  .category-name {
    font-size: 13px;
  }

  .category-description {
    font-size: 12px;
    margin-bottom: 10px;
  }

  .category-details {
    gap: 4px;
    padding-left: 12px;
  }

  .detail-text {
    font-size: 12px;
  }

  .risk-indicators-table thead th,
  .risk-indicators-table tbody td {
    padding: 10px 12px;
    font-size: 12px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .summary-item {
    padding: 10px 12px;
  }

  .summary-label,
  .summary-value {
    font-size: 12px;
  }

  .reminders-list {
    gap: 12px;
    grid-template-columns: 1fr;
  }

  .reminder-item {
    padding: 14px;
  }

  .reminder-header {
    gap: 6px;
    margin-bottom: 10px;
  }

  .reminder-title {
    font-size: 13px;
  }

  .reminder-content {
    font-size: 12px;
    margin-bottom: 10px;
  }

  .reminder-actions {
    gap: 6px;
  }

  .action-item {
    font-size: 11px;
    padding: 3px 10px;
  }

  .original-content {
    padding: 14px;
    font-size: 12px;
  }

  .empty-state {
    padding: 30px 16px;
  }

  .empty-title {
    font-size: 15px;
  }

  .empty-description {
    font-size: 12px;
  }
}
</style>
