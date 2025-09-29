<template>
  <div class="mergeracquisition-section">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataAnalysis /></el-icon>
        <div class="header-content">
          <h3 class="header-title">收购兼并</h3>
          <span class="header-subtitle">Merger & Acquisition</span>
        </div>
      </div>
    </div>

    <div class="section-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无收购兼并数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="data"
          style="width: 100%"
          border
          class="mergeracquisition-table"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
          <el-table-column
            prop="date"
            label="日期"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="targetCompany"
            label="目标公司"
            width="150"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="transactionAmount"
            label="交易金额"
            width="120"
            header-align="center"
            align="right"
            
          />
          <el-table-column
            prop="acquisitionType"
            label="收购类型"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="completionDate"
            label="完成日期"
            width="120"
            header-align="center"
            align="center"
            
          />
          <el-table-column
            prop="content"
            label="详细内容"
            min-width="200"
            header-align="center"
            align="left"
            show-overflow-tooltip
          />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn } from 'element-plus'
import { DataAnalysis } from '@element-plus/icons-vue'
import type { MergerAcquisitionItem } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: MergerAcquisitionItem[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})
</script>

<style scoped>
.merger-acquisition-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #f0f9ff;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.loading-container,
.empty-container {
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-container {
  flex: 1;
}

.merger-acquisition-table {
  border-radius: 6px;
  overflow: hidden;
}

.merger-acquisition-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.merger-acquisition-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
}
</style>