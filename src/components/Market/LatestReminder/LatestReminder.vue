<template>
  <el-card class="latest-reminder-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Bell /></el-icon>
          <div class="header-content">
            <h3 class="header-title">最新提醒</h3>
            <span class="header-subtitle">重要信息提醒</span>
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
      <div class="reminder-sections">
        <div class="reminder-section" v-if="latestTipData || originalContent">
          <div class="section-header">
            <el-icon class="section-icon"><InfoFilled /></el-icon>
            <h4 class="section-title">提醒详情</h4>
          </div>
          <div class="section-content">
            <ComplexTable v-if="latestTipData" :data="latestTipData" />
            <div v-else>暂无结构化数据</div>
          </div>
        </div>

        <div class="reminder-section" v-if="originalContent">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">原文内容</h4>
            <el-button link type="primary" size="small" @click="toggleOriginal" class="ml-auto">
              {{ isOriginalOpen ? '收起' : '展开' }}
            </el-button>
          </div>
          <div v-if="isOriginalOpen" class="section-content original-content-box">
            <div class="original-content">{{ originalContent }}</div>
          </div>
        </div>

        <div v-if="!hasAnyData && !originalContent" class="empty-state">
          <div class="empty-content">
            <el-icon class="empty-icon"><Bell /></el-icon>
            <h4 class="empty-title">暂无最新提醒</h4>
            <p class="empty-description">当前没有重要的市场或公司提醒信息</p>
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bell, InfoFilled, Document } from '@element-plus/icons-vue'
import ComplexTable from '../LatestTip/ComplexTable.vue'
import type { LatestReminderData } from '@/modules/market/latestReminderParser'

interface Props {
  data?: LatestReminderData
  importance?: string
  date?: string
  source?: string
  originalContent?: string
}

const props = withDefaults(defineProps<Props>(), {
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

// 状态管理
const isOriginalOpen = ref(false)

// 计算属性
const latestTipData = computed(() => props.data)

const hasAnyData = computed(() => {
  return props.data?.indicatorsTable ||
         props.data?.metricsSummary?.length ||
         props.data?.latestEvents?.announcements?.length ||
         props.data?.latestEvents?.reports?.length ||
         props.data?.latestEvents?.dividends?.length ||
         props.data?.latestEvents?.specials?.length ||
         props.data?.additionalTables?.length
})

const getImportanceType = (importance: string) => {
  const map: Record<string, string> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return map[importance] || 'info'
}

const getImportanceText = (importance: string) => {
  const map: Record<string, string> = {
    high: '高优先级',
    medium: '中优先级',
    low: '低优先级'
  }
  return map[importance] || '中优先级'
}

const formatDate = (d: any) => {
  try {
    const date = new Date(d)
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  } catch (e) {
    return String(d)
  }
}

const toggleOriginal = () => {
  isOriginalOpen.value = !isOriginalOpen.value
}
</script>

<style scoped>
.latest-reminder-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.latest-reminder-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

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
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #f56c6c; /* Red color for importance */
  background: #fef0f0; /* Light red background */
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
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
  font-size: 12px;
  color: #909399;
}

.card-content {
  padding: 20px;
}

.reminder-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.reminder-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.reminder-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #f56c6c; /* Red color for importance */
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-content {
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.original-content-box {
  background: #fdf6ec; /* Light yellow background for original content */
  border: 1px solid #e6a23c; /* Orange border */
  padding: 12px;
  border-radius: 6px;
  white-space: pre-wrap;
  font-size: 13px;
  color: #e6a23c;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .header-right {
    margin-top: 8px;
  }
  .reminder-sections {
    gap: 16px;
  }
  .reminder-section {
    padding: 12px;
  }
  .section-title {
    font-size: 13px;
  }
  .section-content {
    font-size: 13px;
  }
  .original-content-box {
    font-size: 12px;
    padding: 10px;
  }
}
</style>
