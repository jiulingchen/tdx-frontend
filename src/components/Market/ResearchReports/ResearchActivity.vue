<template>
  <div class="research-activity-container">
    <div class="section-content">
      <el-skeleton v-if="loading" :rows="5" animated />
      
      <div v-else-if="activityData && activityData.activities.length > 0" class="activity-list">
        <div 
          v-for="(activity, index) in activityData.activities" 
          :key="index"
          class="activity-item"
        >
          <div class="activity-header">
            <div class="activity-meta">
              <el-tag type="primary" size="small">
                <el-icon class="tag-icon"><Calendar /></el-icon>
                {{ activity.date }}
              </el-tag>
              <span class="activity-type">{{ activity.activity }}</span>
            </div>
          </div>
          
          <div class="activity-content">
            <div class="participants-section" v-if="activity.participants">
              <div class="section-label">
                <el-icon class="label-icon"><UserFilled /></el-icon>
                <span>参与人员</span>
              </div>
              <div class="participants-text">
                {{ activity.participants }}
              </div>
            </div>
            
            <div class="content-section" v-if="activity.content">
              <div class="section-label">
                <el-icon class="label-icon"><ChatDotRound /></el-icon>
                <span>活动内容</span>
              </div>
              <div class="content-text">
                {{ activity.content }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <el-empty v-else description="暂无调研活动信息数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { User, Calendar, UserFilled, ChatDotRound } from '@element-plus/icons-vue'
import type { ResearchActivityData } from '../../../modules/market/researchReportsParser'

interface Props {
  loading?: boolean
  activityData?: ResearchActivityData | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  activityData: null
})
</script>

<style scoped>
.research-activity-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  background: #f8f9fa;
  color: #303133;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-subtitle {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 2px;
}

.section-content {
  padding: 24px;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.activity-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.activity-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.activity-header {
  background: #f8f9fa;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.tag-icon {
  margin-right: 4px;
}

.activity-type {
  font-weight: 600;
  color: #409eff;
  font-size: 14px;
}

.activity-content {
  padding: 16px;
  background: white;
}

.participants-section,
.content-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.content-section:last-child {
  margin-bottom: 0;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #606266;
  font-size: 14px;
}

.label-icon {
  color: #409eff;
  font-size: 16px;
}

.participants-text,
.content-text {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .activity-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .activity-content {
    padding: 12px;
  }
}
</style>
