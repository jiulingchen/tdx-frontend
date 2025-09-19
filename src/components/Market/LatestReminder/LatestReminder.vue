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
      <!-- 调试信息 -->
      <div v-if="debugMode" class="debug-info">
        <h4>调试信息</h4>
        <p>Props:</p>
        <pre>{{ JSON.stringify({ data, importance, date, source, originalContent }, null, 2) }}</pre>
        <p>Has Structured Data: {{ hasStructuredData }}</p>
        <p>Has Any Data: {{ hasAnyData }}</p>
      </div>
      
      <div class="reminder-sections">
        <!-- 结构化数据展示 -->
        <div class="reminder-section" v-if="hasStructuredData">
          <div class="section-header">
            <div class="section-header-content">
              <el-icon class="section-icon"><InfoFilled /></el-icon>
              <h4 class="section-title">提醒详情</h4>
            </div>
          </div>
          <div class="section-content">
            <ComplexTable :data="data" />
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="!hasStructuredData" class="empty-state">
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
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bell, InfoFilled } from '@element-plus/icons-vue'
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
  data: undefined,
  importance: 'high',
  date: '',
  source: '',
  originalContent: ''
})

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 调试模式
const debugMode = ref(false)

// 计算属性
const hasStructuredData = computed(() => {
  if (!props.data) return false
  
  return (
    (props.data.indicatorsTable && 
     props.data.indicatorsTable.headers && 
     props.data.indicatorsTable.headers.length > 0) ||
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
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  } catch (e) {
    return String(d)
  }
}
</script>

<style scoped>
.debug-info {
  background-color: #ffeeee;
  border: 1px solid #ffcccc;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 15px;
}

.debug-info h4 {
  margin-top: 0;
  color: #d00;
}

.debug-info pre {
  background-color: #fff8f8;
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.latest-reminder-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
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
  background: linear-gradient(90deg, #f56c6c, #e6a23c);
  border-radius: 12px 12px 0 0;
}

.latest-reminder-card:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: linear-gradient(90deg, #fef0f0, #fdf6ec);
  border-bottom: 1px solid #f0f2f5;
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
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #f56c6c, #e6a23c);
  border-radius: 12px;
  box-shadow: 0 4px 8px rgba(245, 108, 108, 0.2);
}

.header-icon {
  font-size: 24px;
  color: white;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-title {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  margin: 0;
  line-height: 1.3;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
  line-height: 1.4;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.importance-tag,
.date-tag {
  border-radius: 20px;
  padding: 4px 12px;
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.card-content {
  padding: 24px;
}

.reminder-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.reminder-section {
  background: #ffffff;
  border-radius: 12px;
  padding: 0;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.reminder-section:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #dcdfe6;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(90deg, #f5f7fa, #f0f2f5);
}

.section-header-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-icon {
  font-size: 18px;
  color: #409eff;
  background: #ecf5ff;
  padding: 6px;
  border-radius: 6px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-content {
  padding: 20px;
  color: #606266;
  line-height: 1.7;
  font-size: 14px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: #fafbfc;
  border-radius: 12px;
  border: 1px dashed #e4e7ed;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-graphic {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f2f5, #e4e7ed);
  border-radius: 50%;
  margin-bottom: 8px;
}

.empty-icon {
  font-size: 36px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 20px;
  color: #303133;
  margin: 0;
  font-weight: 600;
}

.empty-description {
  color: #909399;
  margin: 0;
  font-size: 15px;
  max-width: 300px;
  line-height: 1.5;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 16px 20px;
  }
  
  .header-right {
    align-self: flex-end;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-subtitle {
    font-size: 13px;
  }
  
  .icon-wrapper {
    width: 40px;
    height: 40px;
  }
  
  .header-icon {
    font-size: 20px;
  }
  
  .reminder-sections {
    gap: 20px;
  }
  
  .section-header {
    padding: 14px 16px;
  }
  
  .section-title {
    font-size: 15px;
  }
  
  .section-content {
    padding: 16px;
    font-size: 13px;
  }
  
  .empty-state {
    padding: 40px 16px;
  }
  
  .empty-title {
    font-size: 18px;
  }
  
  .empty-description {
    font-size: 14px;
  }
}
</style>