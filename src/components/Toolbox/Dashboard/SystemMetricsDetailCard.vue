<template>
  <div class="card">
    <div class="card-header">
      <div class="header-left">
        <el-icon class="header-icon"><Monitor /></el-icon>
        <div class="header-text">
          <span class="header-title">系统指标详情</span>
          <span class="header-subtitle">系统、缓存、性能和服务状态监控</span>
        </div>
      </div>
      <div class="header-right">
        <span class="timestamp-info" v-if="data">
          {{ formatTime(data.timestamp) }}
        </span>
      </div>
    </div>
    
    <div v-if="data" class="system-metrics-content">
      <!-- 系统信息 -->
      <div class="metrics-section">
        <h3 class="section-title">
          <el-icon><Cpu /></el-icon>
          系统信息
        </h3>
        <div class="metrics-grid">
          <!-- CPU -->
          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-label">CPU使用率</span>
              <el-tag :type="getUsageTagType(data.system.cpu.usage_percent)" size="small">
                {{ data.system.cpu.usage_percent.toFixed(1) }}%
              </el-tag>
            </div>
            <el-progress
              :percentage="data.system.cpu.usage_percent"
              :color="getUsageColor(data.system.cpu.usage_percent)"
              :stroke-width="8"
            />
            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">核心数:</span>
                <span class="detail-value">{{ data.system.cpu.count }} 核</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">频率:</span>
                <span class="detail-value">{{ formatFrequency(data.system.cpu.frequency) }}</span>
              </div>
            </div>
          </div>
          
          <!-- 内存 -->
          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-label">内存使用率</span>
              <el-tag :type="getUsageTagType(data.system.memory.usage_percent)" size="small">
                {{ data.system.memory.usage_percent.toFixed(1) }}%
              </el-tag>
            </div>
            <el-progress
              :percentage="data.system.memory.usage_percent"
              :color="getUsageColor(data.system.memory.usage_percent)"
              :stroke-width="8"
            />
            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">总量:</span>
                <span class="detail-value">{{ formatBytes(data.system.memory.total) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">已用:</span>
                <span class="detail-value">{{ formatBytes(data.system.memory.used) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">可用:</span>
                <span class="detail-value">{{ formatBytes(data.system.memory.available) }}</span>
              </div>
            </div>
          </div>
          
          <!-- 磁盘 -->
          <div class="metric-card">
            <div class="metric-header">
              <span class="metric-label">磁盘使用率</span>
              <el-tag :type="getUsageTagType(data.system.disk.usage_percent)" size="small">
                {{ data.system.disk.usage_percent.toFixed(1) }}%
              </el-tag>
            </div>
            <el-progress
              :percentage="data.system.disk.usage_percent"
              :color="getUsageColor(data.system.disk.usage_percent)"
              :stroke-width="8"
            />
            <div class="metric-details">
              <div class="detail-item">
                <span class="detail-label">总量:</span>
                <span class="detail-value">{{ formatBytes(data.system.disk.total) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">已用:</span>
                <span class="detail-value">{{ formatBytes(data.system.disk.used) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">空闲:</span>
                <span class="detail-value">{{ formatBytes(data.system.disk.free) }}</span>
              </div>
            </div>
          </div>
          
          <!-- 平台信息 -->
          <div class="metric-card platform-card">
            <div class="metric-header">
              <span class="metric-label">平台信息</span>
            </div>
            <div class="platform-info">
              <div class="platform-item">
                <span class="platform-label">系统:</span>
                <span class="platform-value">{{ data.system.platform.system }}</span>
              </div>
              <div class="platform-item">
                <span class="platform-label">版本:</span>
                <span class="platform-value">{{ data.system.platform.release }}</span>
              </div>
              <div class="platform-item">
                <span class="platform-label">架构:</span>
                <span class="platform-value">{{ data.system.platform.machine }}</span>
              </div>
              <div class="platform-item">
                <span class="platform-label">处理器:</span>
                <span class="platform-value">{{ data.system.platform.processor }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 缓存信息 -->
      <div class="metrics-section">
        <h3 class="section-title">
          <el-icon><Coin /></el-icon>
          缓存统计
        </h3>
        <div class="cache-stats">
          <div class="cache-item">
            <div class="cache-label">命中率</div>
            <div class="cache-value">
              <el-progress
                type="circle"
                :percentage="data.cache.hit_rate_percent"
                :color="getUsageColor(data.cache.hit_rate_percent)"
                :width="80"
              >
                <template #default="{ percentage }">
                  <span class="progress-text">{{ percentage.toFixed(1) }}%</span>
                </template>
              </el-progress>
            </div>
          </div>
          <div class="cache-stats-grid">
            <div class="cache-stat-item">
              <div class="stat-label">命中数</div>
              <div class="stat-value">{{ data.cache.hit_count.toLocaleString() }}</div>
            </div>
            <div class="cache-stat-item">
              <div class="stat-label">未命中数</div>
              <div class="stat-value">{{ data.cache.miss_count.toLocaleString() }}</div>
            </div>
            <div class="cache-stat-item">
              <div class="stat-label">总请求数</div>
              <div class="stat-value">{{ data.cache.total_requests.toLocaleString() }}</div>
            </div>
          </div>
          <div v-if="data.cache.note" class="cache-note">
            <el-alert :title="data.cache.note" type="info" :closable="false" />
          </div>
        </div>
      </div>
      
      <!-- 性能信息 -->
      <div class="metrics-section">
        <h3 class="section-title">
          <el-icon><DataAnalysis /></el-icon>
          性能统计
        </h3>
        <div class="performance-stats">
          <div class="performance-item">
            <div class="performance-label">总操作数</div>
            <div class="performance-value">{{ data.performance.total_operations.toLocaleString() }}</div>
          </div>
          <div class="performance-item">
            <div class="performance-label">成功率</div>
            <div class="performance-value">
              <el-progress
                :percentage="data.performance.success_rate"
                :color="getSuccessRateColor(data.performance.success_rate)"
                :stroke-width="10"
              />
              <span class="percentage-text">{{ data.performance.success_rate.toFixed(1) }}%</span>
            </div>
          </div>
          <div class="performance-item">
            <div class="performance-label">平均耗时</div>
            <div class="performance-value">{{ data.performance.average_duration.toFixed(2) }} ms</div>
          </div>
        </div>
      </div>
      
      <!-- 服务状态 -->
      <div class="metrics-section">
        <h3 class="section-title">
          <el-icon><Connection /></el-icon>
          服务状态
        </h3>
        <div class="service-status">
          <div class="service-status-header">
            <el-tag :type="getServiceStatusTagType(data.service.status)" size="large">
              {{ getServiceStatusText(data.service.status) }}
            </el-tag>
            <span class="service-version">版本: {{ data.service.version }}</span>
          </div>
          <div class="service-details">
            <div class="service-detail-item">
              <span class="service-detail-label">运行时间:</span>
              <span class="service-detail-value">{{ formatUptime(data.service.uptime_seconds) }}</span>
            </div>
            <div class="service-detail-item">
              <span class="service-detail-label">进程ID:</span>
              <span class="service-detail-value">{{ data.service.process_id }}</span>
            </div>
            <div class="service-detail-item">
              <span class="service-detail-label">CPU使用率:</span>
              <span class="service-detail-value">
                <el-progress
                  :percentage="data.service.cpu_percent"
                  :color="getUsageColor(data.service.cpu_percent)"
                  :stroke-width="6"
                  style="width: 150px; display: inline-block; margin-right: 8px;"
                />
                {{ data.service.cpu_percent.toFixed(1) }}%
              </span>
            </div>
            <div class="service-detail-item">
              <span class="service-detail-label">内存使用率:</span>
              <span class="service-detail-value">
                <el-progress
                  :percentage="data.service.memory_percent"
                  :color="getUsageColor(data.service.memory_percent)"
                  :stroke-width="6"
                  style="width: 150px; display: inline-block; margin-right: 8px;"
                />
                {{ data.service.memory_percent.toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <el-empty description="暂无系统指标数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Monitor, Cpu, Coin, DataAnalysis, Connection } from '@element-plus/icons-vue'
import type { SystemMetricsDetail } from '@/modules/toolbox'

const props = defineProps<{
  data: SystemMetricsDetail | null
  loading?: boolean
}>()

const formatTime = (timestamp: string) => {
  try {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN')
  } catch {
    return timestamp
  }
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

const formatFrequency = (frequency: number): string => {
  if (frequency >= 1000) {
    return `${(frequency / 1000).toFixed(1)} GHz`
  }
  return `${frequency} MHz`
}

const formatUptime = (seconds: number): string => {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  const parts: string[] = []
  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}小时`)
  if (minutes > 0) parts.push(`${minutes}分钟`)
  if (secs > 0 || parts.length === 0) parts.push(`${secs}秒`)
  
  return parts.join(' ')
}

const getUsageTagType = (percentage: number): string => {
  if (percentage >= 80) return 'danger'
  if (percentage >= 60) return 'warning'
  if (percentage >= 40) return 'primary'
  return 'success'
}

const getUsageColor = (percentage: number): string => {
  if (percentage >= 80) return '#f56c6c'
  if (percentage >= 60) return '#e6a23c'
  if (percentage >= 40) return '#409eff'
  return '#67c23a'
}

const getSuccessRateColor = (percentage: number): string => {
  if (percentage >= 95) return '#67c23a'
  if (percentage >= 80) return '#409eff'
  if (percentage >= 60) return '#e6a23c'
  return '#f56c6c'
}

const getServiceStatusTagType = (status: string): string => {
  if (status === 'healthy') return 'success'
  if (status === 'degraded') return 'warning'
  if (status === 'unhealthy') return 'danger'
  return 'info'
}

const getServiceStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'degraded': '降级',
    'unhealthy': '不健康',
    'unknown': '未知'
  }
  return statusMap[status] || status
}
</script>

<style scoped>
.system-metrics-content {
  padding: 20px;
}

.metrics-section {
  margin-bottom: 32px;
}

.metrics-section:last-child {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
  padding-bottom: 12px;
  border-bottom: 2px solid #e4e7ed;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.metric-card {
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-label {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.metric-details {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.detail-label {
  color: #909399;
}

.detail-value {
  color: #303133;
  font-weight: 500;
}

.platform-card {
  grid-column: span 2;
}

.platform-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 12px;
}

.platform-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.platform-label {
  font-size: 12px;
  color: #909399;
}

.platform-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.cache-stats {
  display: flex;
  align-items: center;
  gap: 32px;
  flex-wrap: wrap;
}

.cache-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.cache-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.progress-text {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.cache-stats-grid {
  display: flex;
  gap: 24px;
  flex: 1;
}

.cache-stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.cache-note {
  width: 100%;
  margin-top: 16px;
}

.performance-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.performance-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.performance-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.performance-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.percentage-text {
  font-size: 14px;
  color: #606266;
}

.service-status {
  padding: 20px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.service-status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.service-version {
  font-size: 14px;
  color: #606266;
}

.service-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.service-detail-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.service-detail-label {
  font-size: 12px;
  color: #909399;
}

.service-detail-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  display: flex;
  align-items: center;
}

.empty-state {
  padding: 40px;
  text-align: center;
}

.timestamp-info {
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .platform-card {
    grid-column: span 1;
  }
  
  .cache-stats {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .cache-stats-grid {
    width: 100%;
  }
}
</style>

