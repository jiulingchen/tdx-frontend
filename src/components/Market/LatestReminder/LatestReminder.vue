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
import { computed } from 'vue'
import { Bell } from '@element-plus/icons-vue'
import ComplexTable from '../LatestTip/ComplexTable.vue'
import type { LatestReminderData } from '@/modules/market/latestReminderParser'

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
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 24px;
}

.latest-reminder-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, #1a7f37, #0969da, #6b7280);
  background-size: 200% 200%;
  animation: gradientShift 3s ease infinite;
  border-radius: 16px 16px 0 0;
}

.latest-reminder-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-3px);
  border-color: #dee2e6;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #e9ecef;
  background: #ffffff;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #1a7f37, #0969da);
  border-radius: 16px;
  box-shadow: 0 6px 12px rgba(25, 118, 210, 0.25);
}

.header-icon {
  font-size: 28px;
  color: white;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
  line-height: 1.3;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 15px;
  color: #666666;
  font-weight: 500;
  line-height: 1.4;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.importance-tag,
.date-tag {
  border-radius: 24px;
  padding: 6px 16px;
  font-weight: 600;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08);
  letter-spacing: 0.5px;
  border: none;
}

.card-content {
  padding: 28px;
}

.reminder-section {
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  border: 1px solid #e9ecef;
  border-radius: 16px;
  padding: 0;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 28px;
  position: relative;
}

.reminder-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37);
  border-radius: 2px 2px 0 0;
}

.reminder-section:last-child {
  margin-bottom: 0;
}

.reminder-section:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
  border-color: #dee2e6;
}

.reminder-section .section-header {
  display: flex;
  align-items: center;
  padding: 20px 24px;
  font-weight: 600;
  border-bottom: 1px solid #e9ecef;
  background: linear-gradient(90deg, #f8f9fa, #ffffff);
}

.reminder-section .section-header-icon {
  font-size: 20px;
  margin-right: 12px;
  color: #0969da;
}

.reminder-section .section-header-title {
  font-size: 18px;
  margin: 0;
  color: #1a1a1a;
  flex: 1;
}

.reminder-section .section-content {
  padding: 24px;
  background: #ffffff;
}

.section-content {
  padding: 0;
  color: #495057;
  line-height: 1.7;
  font-size: 15px;
}

.section-content p {
  margin: 0 0 12px 0;
}

.section-content p:last-child {
  margin-bottom: 0;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #f8f9fa, #f1f3f4);
  border-radius: 16px;
  margin: 16px 0;
  border: 1px solid #e9ecef;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.empty-state:hover {
  transform: scale(1.01);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.empty-graphic {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  margin: 0 auto 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.empty-icon {
  font-size: 36px;
  color: #0969da;
  background: linear-gradient(135deg, #0969da, #1a7f37);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.empty-title {
  color: #1a1a1a;
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 800;
  background: linear-gradient(90deg, #0969da, #1a7f37);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.empty-description {
  color: #666666;
  margin: 0;
  font-size: 16px;
  max-width: 320px;
  line-height: 1.6;
  margin: 0 auto;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
  }

  .header-right {
    align-self: flex-end;
  }

  .header-title {
    font-size: 20px;
  }

  .header-subtitle {
    font-size: 14px;
  }

  .icon-wrapper {
    width: 48px;
    height: 48px;
  }

  .header-icon {
    font-size: 24px;
  }

  .importance-tag,
  .date-tag {
    padding: 4px 12px;
    font-size: 13px;
  }

  .card-content {
    padding: 20px;
  }

  .reminder-section .section-header {
    padding: 14px 16px;
  }

  .reminder-section .section-content {
    padding: 14px 16px;
  }

  .section-content {
    padding: 0;
    font-size: 14px;
  }

  .section-content p {
    margin: 0 0 10px 0;
  }

  .empty-state {
    padding: 50px 20px;
  }

  .empty-title {
    font-size: 20px;
  }

  .empty-description {
    font-size: 15px;
  }

  .empty-graphic {
    width: 70px;
    height: 70px;
  }

  .empty-icon {
    font-size: 32px;
  }
}
</style>
