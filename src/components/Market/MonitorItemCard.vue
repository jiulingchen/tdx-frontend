<template>
  <div class="monitor-item-card" :class="{ 'loading': loading, 'error': error }">
    <!-- 头部信息 -->
    <div class="card-header">
      <div class="symbol-info">
        <div class="symbol-main">
          <span class="symbol">{{ symbol }}</span>
          <span v-if="displayName" class="stock-name">{{ displayName }}</span>
          <span class="market-tag" :class="market">{{ market }}</span>
        </div>
        <div class="price-info" v-if="quote && !loading && !error">
          <span class="current-price" :class="priceChangeClass">{{ formatPrice(quote.last) }}</span>
          <span class="price-change" :class="priceChangeClass">
            {{ formatChange(quote.last - quote.pre_close) }}
            ({{ formatChangePercent(quote.last, quote.pre_close) }})
          </span>
        </div>
      </div>
      <div class="card-actions">
        <el-button 
          size="small" 
          :icon="Refresh" 
          @click="refreshQuote"
          :loading="loading"
          :disabled="loading"
          class="refresh-btn"
          circle
        />
        <el-button 
          class="remove-btn" 
          type="danger" 
          size="small" 
          :icon="Delete"
          @click="handleRemove"
          circle
        />
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="2" animated />
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-state">
      <el-alert
        :title="error"
        type="error"
        :closable="false"
        show-icon
        class="error-alert"
      >
        <template #default>
          <el-button size="small" @click="refreshQuote" type="primary">重试</el-button>
        </template>
      </el-alert>
    </div>

    <!-- 数据展示 -->
    <div v-else-if="quote" class="data-content">
      <div class="data-grid">
        <div class="data-item">
          <span class="label">今开</span>
          <span class="value">{{ formatPrice(quote.open) }}</span>
        </div>
        <div class="data-item">
          <span class="label">最高</span>
          <span class="value high">{{ formatPrice(quote.high) }}</span>
        </div>
        <div class="data-item">
          <span class="label">最低</span>
          <span class="value low">{{ formatPrice(quote.low) }}</span>
        </div>
        <div class="data-item">
          <span class="label">昨收</span>
          <span class="value">{{ formatPrice(quote.pre_close) }}</span>
        </div>
        <div class="data-item">
          <span class="label">成交量</span>
          <span class="value">{{ formatVolume(quote.volume) }}</span>
        </div>
        <div class="data-item">
          <span class="label">成交额</span>
          <span class="value">{{ formatAmount(quote.amount) }}</span>
        </div>
      </div>
      <div class="timestamp">
        更新: {{ formatTimestamp(quote.timestamp) }}
      </div>
    </div>

    <!-- 无数据状态 -->
    <div v-else class="no-data">
      <el-empty description="暂无数据" :image-size="60" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Refresh, Delete } from '@element-plus/icons-vue'
import { useMonitorItemCard } from '../../modules/market/MonitorItemCard'
import '@/assets/styles/market/MonitorItemCard.css'
import type { MonitorItemCardProps } from '../../modules/market/MonitorItemCard'

interface Emit {
  (e: 'remove', symbol: string): void
}

const props = withDefaults(defineProps<MonitorItemCardProps>(), {
  symbol: '',
  market: 'SZ',
  autoRefreshInterval: 10000
})

const emit = defineEmits<Emit>()

const {
  loading,
  error,
  quote,
  displayName,
  priceChangeClass,
  fetchQuote,
  refreshQuote,
  formatPrice,
  formatChange,
  formatChangePercent,
  formatVolume,
  formatAmount,
  formatTimestamp
} = useMonitorItemCard(props)

const handleRemove = () => {
  emit('remove', props.symbol)
}
</script>