<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><DataLine /></el-icon>
        <div class="header-text">
          <span class="header-title">市场状态</span>
          <span class="header-subtitle">实时市场交易状态</span>
        </div>
      </div>
      <div class="header-right">
        <el-button 
          type="primary" 
          size="small" 
          :icon="Refresh" 
          @click="handleRefresh"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
    </div>
    
    <div v-if="data" class="market-status-content">
      <!-- 总体状态 -->
      <div class="status-overview" :class="statusClass">
        <div class="status-header">
          <div class="status-icon">
            <el-icon v-if="data.status === 'open'"><CircleCheck /></el-icon>
            <el-icon v-else-if="data.status === 'closed'"><CircleClose /></el-icon>
            <el-icon v-else><Warning /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-title">{{ statusText }}</div>
            <div class="status-message">{{ data.message }}</div>
          </div>
        </div>
        <div class="status-time">
          <div class="time-label">更新时间</div>
          <div class="time-value">{{ formatTime(data.timestamp) }}</div>
        </div>
      </div>
      
      <!-- 详细信息 -->
      <div class="status-details">
        <div class="detail-row">
          <span class="detail-label">交易日状态:</span>
          <el-tag :type="data.details.is_trading_day ? 'success' : 'info'">
            {{ data.details.is_trading_day ? '交易日' : '非交易日' }}
          </el-tag>
        </div>
        <div class="detail-row">
          <span class="detail-label">是否周末:</span>
          <el-tag :type="data.details.is_weekend ? 'warning' : 'success'">
            {{ data.details.is_weekend ? '是' : '否' }}
          </el-tag>
        </div>
        <div class="detail-row">
          <span class="detail-label">当前时间:</span>
          <span class="detail-value">{{ data.details.current_time }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">交易时段:</span>
          <el-tag :type="getSessionTagType(data.details.trading_session)">
            {{ getSessionText(data.details.trading_session) }}
          </el-tag>
        </div>
        <div class="detail-row">
          <span class="detail-label">服务器时间:</span>
          <span class="detail-value">{{ formatTime(data.details.server_time) }}</span>
        </div>
      </div>
      
      <!-- 市场详情 -->
      <div class="market-details">
        <div class="market-item">
          <div class="market-header">
            <el-icon class="market-icon"><OfficeBuilding /></el-icon>
            <span class="market-name">上海市场</span>
            <el-tag :type="data.details.shanghai.is_open ? 'success' : 'danger'" size="small">
              {{ data.details.shanghai.is_open ? '开市' : '休市' }}
            </el-tag>
          </div>
          <div class="market-info">
            <div class="info-item">
              <span class="info-label">交易状态:</span>
              <span class="info-value">{{ getSessionText(data.details.shanghai.trading_session) }}</span>
            </div>
            <div v-if="data.details.shanghai.next_open" class="info-item">
              <span class="info-label">下次开市:</span>
              <span class="info-value">{{ formatTime(data.details.shanghai.next_open) }}</span>
            </div>
          </div>
        </div>
        
        <div class="market-item">
          <div class="market-header">
            <el-icon class="market-icon"><OfficeBuilding /></el-icon>
            <span class="market-name">深圳市场</span>
            <el-tag :type="data.details.shenzhen.is_open ? 'success' : 'danger'" size="small">
              {{ data.details.shenzhen.is_open ? '开市' : '休市' }}
            </el-tag>
          </div>
          <div class="market-info">
            <div class="info-item">
              <span class="info-label">交易状态:</span>
              <span class="info-value">{{ getSessionText(data.details.shenzhen.trading_session) }}</span>
            </div>
            <div v-if="data.details.shenzhen.next_open" class="info-item">
              <span class="info-label">下次开市:</span>
              <span class="info-value">{{ formatTime(data.details.shenzhen.next_open) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <el-empty description="暂无市场状态数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DataLine, Refresh, CircleCheck, CircleClose, Warning, OfficeBuilding } from '@element-plus/icons-vue'
import type { MarketStatus } from '@/modules/toolbox'

const props = defineProps<{
  data: MarketStatus | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'refresh': []
}>()

const statusClass = computed(() => {
  if (!props.data) return ''
  if (props.data.status === 'open') return 'status-open'
  if (props.data.status === 'closed') return 'status-closed'
  return 'status-unknown'
})

const statusText = computed(() => {
  if (!props.data) return '未知'
  if (props.data.status === 'open') return '市场开市'
  if (props.data.status === 'closed') return '市场休市'
  return '状态未知'
})

const handleRefresh = () => {
  emit('refresh')
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    if (isNaN(date.getTime())) return timeStr
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return timeStr
  }
}

const getSessionText = (session: string) => {
  const sessionMap: Record<string, string> = {
    'open': '开市',
    'closed': '休市',
    'pre_market': '盘前',
    'morning': '上午',
    'lunch': '午休',
    'afternoon': '下午',
    'after_hours': '盘后',
    'night': '夜盘'
  }
  return sessionMap[session] || session
}

const getSessionTagType = (session: string) => {
  if (session === 'open' || session === 'morning' || session === 'afternoon') return 'success'
  if (session === 'closed') return 'danger'
  if (session === 'pre_market' || session === 'after_hours') return 'warning'
  return 'info'
}
</script>

<style scoped>
.market-status-content {
  padding: 20px;
}

.status-overview {
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-overview.status-open {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: white;
}

.status-overview.status-closed {
  background: linear-gradient(135deg, #909399 0%, #b1b3b8 100%);
  color: white;
}

.status-overview.status-unknown {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
  color: white;
}

.status-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-icon {
  font-size: 48px;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-title {
  font-size: 24px;
  font-weight: bold;
}

.status-message {
  font-size: 14px;
  opacity: 0.9;
}

.status-time {
  text-align: right;
}

.time-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 4px;
}

.time-value {
  font-size: 14px;
  font-weight: bold;
}

.status-details {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e4e7ed;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: #606266;
  font-size: 14px;
}

.detail-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.market-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.market-item {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
}

.market-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.market-icon {
  font-size: 20px;
  color: #409eff;
}

.market-name {
  flex: 1;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.market-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  color: #909399;
  font-size: 14px;
}

.info-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.empty-state {
  padding: 40px;
  text-align: center;
}
</style>

