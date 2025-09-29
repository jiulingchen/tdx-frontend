<template>
  <div class="shareholder-changes">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <div class="header-content">
          <h3 class="header-title">股东持股变动</h3>
          <span class="header-subtitle">Shareholder Changes</span>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="4" animated />
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <el-empty 
        :image-size="60" 
        description="获取持股变动数据失败"
      >
        <template #description>
          <p class="error-message">{{ error }}</p>
        </template>
      </el-empty>
    </div>

    <!-- 数据展示 -->
    <div v-else-if="data && data.hasData && data.changes.length > 0" class="data-container">
      <!-- 变动列表 -->
      <div class="table-container">
        <el-table 
          :data="data.changes" 
          stripe 
          border
          class="shareholder-changes-table"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
        <el-table-column 
          prop="shareholderName" 
          label="股东名称" 
          min-width="120"
          show-overflow-tooltip
          header-align="center"
          align="left"
        />
        <el-table-column 
          prop="changeType" 
          label="变动类型" 
          width="100"
          header-align="center"
          align="center"
        >
          <template #default="{ row }">
            <el-tag 
              :type="getChangeTypeTag(row.changeType)" 
              size="small"
            >
              {{ row.changeType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column 
          prop="changeAmount" 
          label="变动数量" 
          width="120"
          header-align="center"
          align="right"
        >
          <template #default="{ row }">
            <span 
              :class="getChangeAmountClass(row.changeAmount)"
            >
              {{ row.changeAmount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column 
          prop="changeRatio" 
          label="变动比例" 
          width="100"
          header-align="center"
          align="right"
        >
          <template #default="{ row }">
            <span 
              :class="getChangeRatioClass(row.changeRatio)"
            >
              {{ row.changeRatio }}
            </span>
          </template>
        </el-table-column>
        <el-table-column 
          prop="beforeRatio" 
          label="变动前比例" 
          width="100"
          header-align="center"
          align="right"
        />
        <el-table-column 
          prop="afterRatio" 
          label="变动后比例" 
          width="100"
          header-align="center"
          align="right"
        />
        <el-table-column 
          prop="changeDate" 
          label="变动日期" 
          width="100"
          header-align="center"
          align="center"
        />
        </el-table>
      </div>

      <!-- 更新信息 -->
      <div class="update-info">
        <span class="update-label">数据更新时间：</span>
        <span class="update-value">{{ data.updateDate || '--' }}</span>
      </div>
    </div>

    <!-- 空数据状态 -->
    <div v-else class="empty-container">
      <el-empty 
        :image-size="60" 
        description="暂无持股变动数据"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn, ElTag } from 'element-plus'
import { TrendCharts } from '@element-plus/icons-vue'
import { useShareholderChanges } from '../../../../modules/market/shareholderChanges'
import type { ShareholderChangesProps } from '../../../../modules/market/types/shareholderChangesTypes'

// Props
const props = defineProps<ShareholderChangesProps>()

// 使用股东持股变动数据
const { loading, error, data, hasData, isEmpty } = useShareholderChanges(props)

// 调试信息
console.log('ShareholderChanges 组件状态:', {
  loading: loading.value,
  error: error.value,
  data: data.value,
  hasData: hasData.value,
  isEmpty: isEmpty.value,
  dataHasData: data.value?.hasData,
  dataChangesLength: data.value?.changes?.length
})

// 表格样式
const headerCellStyle = {
  backgroundColor: '#f5f7fa',
  color: '#606266',
  fontWeight: 'bold',
  fontSize: '14px'
}

const cellStyle = {
  fontSize: '13px',
  color: '#606266'
}

// 获取变动类型标签样式
const getChangeTypeTag = (type: string) => {
  switch (type) {
    case '增持':
      return 'success'
    case '减持':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取变动数量样式类
const getChangeAmountClass = (amount: string) => {
  if (amount.startsWith('+')) {
    return 'increase-amount'
  } else if (amount.startsWith('-')) {
    return 'decrease-amount'
  }
  return 'neutral-amount'
}

// 获取变动比例样式类
const getChangeRatioClass = (ratio: string) => {
  if (ratio.startsWith('+')) {
    return 'increase-ratio'
  } else if (ratio.startsWith('-')) {
    return 'decrease-ratio'
  }
  return 'neutral-ratio'
}

// 组件挂载时获取数据
onMounted(() => {
  // 数据获取由composable自动处理
})
</script>

<style scoped>
.shareholder-changes {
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

.shareholder-changes::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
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


.loading-container,
.error-container,
.empty-container {
  padding: 20px;
}

.error-message {
  color: #f56c6c;
  margin-bottom: 12px;
}

.data-container {
  padding: 24px;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: #ffffff;
}

.shareholder-changes-table {
  width: 100%;
  min-width: 800px;
  border-radius: 12px;
  overflow: hidden;
}

/* 表格样式优化 */
.shareholder-changes-table :deep(.el-table__header-wrapper) {
  border-radius: 12px 12px 0 0;
}

.shareholder-changes-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.shareholder-changes-table :deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
  padding: 16px 12px;
}

.shareholder-changes-table :deep(.el-table__body) {
  background: #ffffff;
}

.shareholder-changes-table :deep(.el-table__row) {
  transition: all 0.3s ease;
}

.shareholder-changes-table :deep(.el-table__row:hover) {
  background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.shareholder-changes-table :deep(.el-table__row td) {
  border-bottom: 1px solid #f1f3f4;
  padding: 14px 12px;
  font-size: 13px;
  color: #495057;
}

.shareholder-changes-table :deep(.el-table__row--striped td) {
  background: #fafbfc;
}

.shareholder-changes-table :deep(.el-table__row--striped:hover td) {
  background: transparent !important;
}

/* 股东名称列特殊样式 */
.shareholder-changes-table :deep(.el-table__body tr td:first-child) {
  font-weight: 500;
  color: #2c3e50;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

/* 数值列样式 */
.shareholder-changes-table :deep(.el-table__body tr td:not(:first-child)) {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-weight: 500;
  color: #1a73e8;
}

/* 表格边框优化 */
.shareholder-changes-table :deep(.el-table__border-left-patch) {
  border-left: none;
}

.shareholder-changes-table :deep(.el-table__border-bottom-patch) {
  border-bottom: none;
}

.shareholder-changes-table :deep(.el-table__border-right-patch) {
  border-right: none;
}

.increase-amount,
.increase-ratio {
  color: #67c23a;
  font-weight: 600;
}

.decrease-amount,
.decrease-ratio {
  color: #f56c6c;
  font-weight: 600;
}

.neutral-amount,
.neutral-ratio {
  color: #909399;
}

.update-info {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #28a745;
}

.update-label {
  font-weight: 500;
  color: #6c757d;
  margin-right: 8px;
}

.update-value {
  color: #e4e7ed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .changes-table {
    font-size: 12px;
  }
}

/* 深色主题支持 */
@media (prefers-color-scheme: dark) {
  .shareholder-changes {
    background: #1e1e1e;
    color: #e4e7ed;
  }
  
  .update-info {
    background: #2d2d2d;
    border-left-color: #28a745;
  }
  
  .update-label {
    color: #c0c4cc;
  }
  
  .update-value {
    color: #e4e7ed;
  }
}
</style>