<template>
  <el-card class="latest-reminder-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <div class="icon-wrapper">
            <el-icon class="header-icon"><Bell /></el-icon>
          </div>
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
      <!-- 结构化数据展示 -->
      <div class="reminder-section" v-if="hasStructuredData">
        <div class="section-header">
          <el-icon class="section-header-icon"><Bell /></el-icon>
          <h4 class="section-header-title">最新提醒详情</h4>
        </div>
        <div class="section-content">
          <ComplexTable :data="data" />
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <div class="empty-content">
          <div class="empty-graphic">
            <el-icon class="empty-icon"><Bell /></el-icon>
          </div>
          <h4 class="empty-title">暂无最新提醒</h4>
          <p class="empty-description">当前没有重要的市场或公司提醒信息</p>
          <el-button
            v-if="source"
            type="primary"
            size="small"
            @click="$emit('refresh')"
            round
          >
            刷新数据
          </el-button>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import {computed} from 'vue'
import {Bell} from '@element-plus/icons-vue'
import ComplexTable from '../LatestTip/ComplexTable.vue'
import type {LatestReminderData} from '@/modules/market/latestReminderParser'

interface Props {
  data?: LatestReminderData
  importance?: string
  date?: string
  source?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: undefined,
  importance: 'high',
  date: '',
  source: ''
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 计算属性
const hasStructuredData = computed(() => {
  if (!props.data) return false

  return (
    (props.data.indicatorsTable &&
     props.data.indicatorsTable.headers &&
     props.data.indicatorsTable.headers.length > 0 &&
     props.data.indicatorsTable.rows &&
     props.data.indicatorsTable.rows.length > 0) ||
    (props.data.metricsSummary && props.data.metricsSummary.length > 0) ||
    (props.data.latestEvents && (
      (props.data.latestEvents.announcements && props.data.latestEvents.announcements.length > 0) ||
      (props.data.latestEvents.reports && props.data.latestEvents.reports.length > 0) ||
      (props.data.latestEvents.dividends && props.data.latestEvents.dividends.length > 0) ||
      (props.data.latestEvents.specials && props.data.latestEvents.specials.length > 0)
    )) ||
    (props.data.additionalTables && props.data.additionalTables.length > 0)
  )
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
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      return String(d)
    }

    // 获取完整的日期和时间信息
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    // 返回完整的时间格式 YYYY-MM-DD HH:mm:ss
    return `${y}-${m}-${day} ${hours}:${minutes}:${seconds}`
  } catch (e) {
    return String(d)
  }
}
</script>

<style scoped>
.latest-reminder-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.latest-reminder-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.latest-reminder-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-3px);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e6ebf5;
  background: linear-gradient(120deg, #f8f9ff, #f0f7ff);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-icon {
  font-size: 24px;
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
  border-radius: 8px;
  padding: 8px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-title {
  font-size: 20px;
  font-weight: 600;
  color: #2d3d50;
  margin: 0;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 14px;
  color: #6b7b8f;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.importance-tag,
.date-tag {
  height: 24px;
  line-height: 22px;
  border-radius: 12px;
  font-weight: 500;
}

.card-content {
  padding: 24px;
}

.reminder-section {
  border: 1px solid #e6ebf5;
  border-radius: 12px;
  padding: 0;
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.reminder-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.reminder-section .section-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  font-weight: 600;
  border-bottom: 1px solid #e6ebf5;
  background: linear-gradient(120deg, #f8faff, #f0f7ff);
}

.reminder-section .section-header-icon {
  font-size: 20px;
  margin-right: 12px;
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
  border-radius: 6px;
  padding: 6px;
}

.reminder-section .section-header-title {
  font-size: 18px;
  margin: 0;
  color: #2d3d50;
  flex: 1;
}

.reminder-section .section-content {
  padding: 20px;
  background: #ffffff;
}

.section-content {
  padding: 0;
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.section-content p {
  margin: 0 0 12px 0;
}

.section-content p:last-child {
  margin-bottom: 0;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 32px;
  background: linear-gradient(120deg, #f8faff, #f0f7ff);
  border-radius: 12px;
  border: 1px dashed #d9e4f5;
}

.empty-content {
  text-align: center;
  max-width: 400px;
}

.empty-graphic {
  margin-bottom: 20px;
}

.empty-icon {
  font-size: 64px;
  color: #c0cde0;
  margin-bottom: 20px;
}

.empty-title {
  margin: 0 0 12px;
  font-size: 20px;
  color: #4a5a70;
  font-weight: 600;
}

.empty-description {
  margin: 0;
  font-size: 16px;
  color: #6b7b8f;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .latest-reminder-card {
    border-radius: 12px;
  }
  
  .latest-reminder-card::before {
    height: 3px;
  }
  
  .card-header {
    padding: 16px 20px;
    gap: 12px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 6px;
  }
  
  .header-content {
    gap: 2px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-subtitle {
    font-size: 13px;
  }
  
  .header-right {
    gap: 8px;
  }
  
  .importance-tag,
  .date-tag {
    height: 22px;
    line-height: 20px;
    font-size: 12px;
  }
  
  .card-content {
    padding: 16px;
  }
  
  .reminder-section .section-header {
    padding: 14px 16px;
  }
  
  .reminder-section .section-header-icon {
    font-size: 18px;
    padding: 5px;
    margin-right: 10px;
  }
  
  .reminder-section .section-header-title {
    font-size: 16px;
  }
  
  .reminder-section .section-content {
    padding: 16px;
  }
  
  .empty-state {
    min-height: 250px;
    padding: 24px;
    border-radius: 10px;
  }
  
  .empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }
  
  .empty-title {
    font-size: 18px;
    margin-bottom: 10px;
  }
  
  .empty-description {
    font-size: 14px;
  }
}
</style>