<template>
  <div class="ring-analysis-container">
    <div class="analysis-header">
      <div class="header-content">
        <el-icon class="header-icon"><TrendCharts /></el-icon>
        <h3 class="header-title">环比分析</h3>
        <span class="header-subtitle">Ring Analysis</span>
      </div>
    </div>

    <div class="analysis-content">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="analysis && analysis.items && analysis.items.length > 0" class="analysis-list">
        <div v-for="(item, index) in analysis.items" :key="index" class="analysis-item">
          <div class="analysis-header-item">
            <el-icon class="analysis-icon"><DataAnalysis /></el-icon>
            <span class="analysis-title">{{ item.title }}</span>
            <el-tag :type="getAnalysisType(item.type)" size="small">{{ item.type }}</el-tag>
          </div>
          <div class="analysis-content-item">
            <p class="analysis-description">{{ item.description }}</p>
            <div class="analysis-details">
              <span class="analysis-date">{{ item.date }}</span>
              <span class="analysis-source">{{ item.source }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <el-icon class="empty-icon"><TrendCharts /></el-icon>
        <p class="empty-text">暂无环比分析数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TrendCharts, DataAnalysis } from '@element-plus/icons-vue'
import type { RingAnalysisData } from '@/utils/financialDataParser'

const props = defineProps<{
  loading?: boolean
  analysis?: RingAnalysisData
}>()

const getAnalysisType = (type: string) => {
  switch (type) {
    case '增长': return 'success'
    case '下降': return 'danger'
    case '持平': return 'info'
    default: return 'warning'
  }
}
</script>

<style scoped>
.ring-analysis-container {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.analysis-header {
  padding: 20px 24px;
  border-bottom: 1px solid #ebeef5;
  background: #f8f9fa;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.analysis-content {
  padding: 24px;
}

.analysis-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.analysis-item {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}

.analysis-item:hover {
  background: #f0f7ff;
  border-color: #409eff;
}

.analysis-header-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.analysis-icon {
  font-size: 16px;
  color: #409eff;
}

.analysis-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.analysis-content-item {
  margin-left: 24px;
}

.analysis-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

.analysis-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.analysis-date {
  font-weight: 500;
}

.analysis-source {
  font-style: italic;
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
@media (max-width: 768px) {
  .analysis-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .analysis-content {
    padding: 16px;
  }
  
  .analysis-item {
    padding: 12px;
  }
  
  .analysis-content-item {
    margin-left: 20px;
  }
}
</style>