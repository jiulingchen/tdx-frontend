<template>
  <div class="subject-changes-container">
    <div class="changes-header">
      <div class="header-content">
        <el-icon class="header-icon"><Edit /></el-icon>
        <h3 class="header-title">科目变化</h3>
        <span class="header-subtitle">Subject Changes</span>
      </div>
    </div>

    <div class="changes-content">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="changes && changes.length > 0" class="changes-list">
        <div v-for="(change, index) in changes" :key="index" class="change-item">
          <div class="change-header">
            <el-icon class="change-icon"><InfoFilled /></el-icon>
            <span class="change-title">{{ change.title }}</span>
            <el-tag :type="getChangeType(change.type)" size="small">{{ change.type }}</el-tag>
          </div>
          <div class="change-content">
            <p class="change-description">{{ change.description }}</p>
            <div class="change-details">
              <span class="change-date">{{ change.date }}</span>
              <span class="change-source">{{ change.source }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <el-icon class="empty-icon"><Edit /></el-icon>
        <p class="empty-text">暂无科目变化数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Edit, InfoFilled } from '@element-plus/icons-vue'
import type { SubjectChange } from '@/utils/financialDataParser'

const props = defineProps<{
  loading?: boolean
  changes?: SubjectChange[]
}>()

const getChangeType = (type: string) => {
  switch (type) {
    case '新增': return 'success'
    case '删除': return 'danger'
    case '修改': return 'warning'
    default: return 'info'
  }
}
</script>

<style scoped>
.subject-changes-container {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  margin-bottom: 20px;
}

.changes-header {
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

.changes-content {
  padding: 24px;
}

.changes-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.change-item {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}

.change-item:hover {
  background: #f0f7ff;
  border-color: #409eff;
}

.change-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.change-icon {
  font-size: 16px;
  color: #409eff;
}

.change-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.change-content {
  margin-left: 24px;
}

.change-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

.change-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.change-date {
  font-weight: 500;
}

.change-source {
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
  .changes-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .changes-content {
    padding: 16px;
  }
  
  .change-item {
    padding: 12px;
  }
  
  .change-content {
    margin-left: 20px;
  }
}
</style>
