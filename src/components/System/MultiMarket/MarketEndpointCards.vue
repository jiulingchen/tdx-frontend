<script setup lang="ts">
import type { MarketEndpoint } from '@/modules/system/composables/useMultiMarketAdapter'

interface Props {
  markets: MarketEndpoint[]
  loading: boolean
}

defineProps<Props>()

function getStatusTagType(status: MarketEndpoint['status']) {
  if (status === 'online') return 'success'
  if (status === 'degraded') return 'warning'
  return 'danger'
}

function formatLatency(value: number) {
  return value ? `${value.toFixed(0)} ms` : '--'
}

function formatCoverage(value: number) {
  return (value * 100).toFixed(1) + '%'
}
</script>

<template>
  <el-card shadow="never" class="market-cards" v-loading="loading">
    <template #header>
      <div class="card-header">
        <span class="card-title">市场接入卡片</span>
      </div>
    </template>

    <el-empty v-if="!loading && markets.length === 0" description="暂无市场" />

    <div v-else class="card-grid">
      <el-card
        v-for="market in markets"
        :key="market.market"
        shadow="hover"
        class="market-card"
      >
        <div class="market-header">
          <div class="title">
            <span class="market-name">{{ market.market }}</span>
            <span class="region">{{ market.region }}</span>
          </div>
          <el-tag :type="getStatusTagType(market.status)" size="small">
            {{ market.status === 'online' ? '在线' : market.status === 'degraded' ? '性能下降' : '离线' }}
          </el-tag>
        </div>

        <div class="metric-row">
          <div class="metric">
            <span class="label">延迟</span>
            <span class="value">{{ formatLatency(market.latencyMs) }}</span>
          </div>
          <div class="metric">
            <span class="label">吞吐</span>
            <span class="value">{{ market.throughput.toLocaleString('zh-CN') }}</span>
            <span class="suffix">条/秒</span>
          </div>
          <div class="metric">
            <span class="label">覆盖率</span>
            <span class="value">{{ formatCoverage(market.coverage) }}</span>
          </div>
        </div>

        <el-divider>适配器</el-divider>
        <div class="adapter-list">
          <div v-for="adapter in market.adapters" :key="adapter.name" class="adapter-item">
            <div class="adapter-info">
              <span class="adapter-name">{{ adapter.name }}</span>
              <el-tag
                :type="adapter.status === 'ready' ? 'success' : adapter.status === 'syncing' ? 'warning' : 'danger'"
                size="small"
              >
                {{ adapter.status === 'ready' ? '就绪' : adapter.status === 'syncing' ? '同步中' : '异常' }}
              </el-tag>
            </div>
            <div class="adapter-meta">
              协议 {{ adapter.protocol }} · 滞后 {{ adapter.lagSeconds.toFixed(1) }} 秒
            </div>
          </div>
        </div>

        <div class="footer">
          最近同步：{{ new Date(market.lastSync).toLocaleTimeString('zh-CN') }}
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<style scoped>
.market-cards {
  border-radius: 12px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.market-card {
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.market-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title {
  display: flex;
  flex-direction: column;
}

.market-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.region {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.metric-row {
  display: flex;
  gap: 12px;
}

.metric {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}

.label {
  color: var(--el-text-color-secondary);
}

.value {
  font-size: 18px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.suffix {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.adapter-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.adapter-item {
  padding: 8px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
}

.adapter-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
}

.adapter-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.footer {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
