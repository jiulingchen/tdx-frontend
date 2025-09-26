<template>
  <div class="latest-tip-section">
    <h4 class="section-title">{{ data.title || '关键指标摘要' }}</h4>
    <div class="metrics-container">
      <div class="metrics-masonry">
        <div 
          v-for="(metric, i) in processedMetrics" 
          :key="i" 
          class="metric-tile"
          :class="getMetricTileClass(metric)"
        >
          <div class="metric-tile-header">
            <span class="metric-label">{{ metric.label }}</span>
            <div v-if="metric.change !== undefined && metric.change !== null" class="metric-change-badge" :class="metric.change >= 0 ? 'positive' : 'negative'">
              {{ metric.change >= 0 ? '+' : '' }}{{ metric.change.toFixed(2) }}%
            </div>
          </div>
          
          <!-- 分红信息特殊处理 -->
          <div v-if="isDividendMetric(metric)" class="dividend-metric-content">
            <div class="dividend-list">
              <div 
                v-for="(dividend, j) in metric.dividends" 
                :key="j" 
                class="dividend-item"
              >
                <div class="dividend-amount">{{ dividend.amount && dividend.amount !== null ? dividend.amount.toFixed(2) + '元/股' : '--' }}</div>
                <div class="dividend-details">
                  <div v-if="dividend.recordDate"><strong>股权登记日:</strong> {{ dividend.recordDate }}</div>
                  <div v-if="dividend.exDate"><strong>除权除息日:</strong> {{ dividend.exDate }}</div>
                  <div v-if="dividend.details">{{ dividend.details }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 普通指标 -->
          <div v-else class="metric-content">
            <div class="metric-value" :class="getValueClass(metric.value)">
              {{ formatValue(metric.value) }}
            </div>
            <div class="metric-description">{{ metric.description }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useMetricsSummary } from '@/modules/market/metricsSummary'

const props = defineProps<{
  data: {
    title?: string
    metrics?: Array<{
      label: string
      value?: number | string | null
      change?: number | null
      description?: string
      dividends?: Array<{
        amount?: number | null
        recordDate?: string
        exDate?: string
        details?: string
      }>
    }>
  }
}>()

const {
  processedMetrics,
  getMetricTileClass,
  isDividendMetric,
  getValueClass,
  formatValue
} = useMetricsSummary(props)
</script>

<style scoped>
.latest-tip-section {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.latest-tip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.latest-tip-section:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-3px);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #2d3d50;
  margin: 0;
  letter-spacing: 0.5px;
  padding: 20px 24px 16px;
}

.metrics-container {
  padding: 0 24px 24px;
}

.metrics-masonry {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.metric-tile {
  background: linear-gradient(120deg, #f8fbff, #f0f7ff);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #d9e4f5;
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.metric-tile::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37);
  border-radius: 16px 16px 0 0;
}

.metric-tile:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.metric-tile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.metric-label {
  font-size: 16px;
  font-weight: 600;
  color: #2d3d50;
}

.metric-change-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  color: white;
}

.metric-change-badge.positive {
  background: linear-gradient(120deg, #1a7f37, #67c23a);
}

.metric-change-badge.negative {
  background: linear-gradient(120deg, #a61d24, #f56c6c);
}

.metric-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.metric-value {
  font-size: 28px;
  font-weight: 800;
  color: #2d3d50;
  text-align: center;
}

.metric-description {
  font-size: 14px;
  color: #6b7b8f;
  text-align: center;
  line-height: 1.6;
}

.dividend-metric-content {
  margin-top: 16px;
}

.dividend-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dividend-item {
  padding: 16px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 12px;
  border: 1px solid #e6ebf5;
  transition: all 0.3s ease;
}

.dividend-item:hover {
  background: rgba(240, 247, 255, 0.7);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.dividend-amount {
  font-size: 20px;
  font-weight: 700;
  color: #2d3d50;
  margin-bottom: 8px;
  text-align: center;
}

.dividend-details {
  font-size: 13px;
  color: #6b7b8f;
  line-height: 1.6;
}

.dividend-details > div {
  margin-bottom: 4px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-section {
    border-radius: 12px;
    margin-bottom: 16px;
  }
  
  .latest-tip-section::before {
    height: 3px;
  }
  
  .section-title {
    font-size: 18px;
    padding: 16px 20px 12px;
  }
  
  .metrics-container {
    padding: 0 16px 16px;
  }
  
  .metrics-masonry {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .metric-tile {
    padding: 20px;
    border-radius: 14px;
  }
  
  .metric-tile::before {
    height: 3px;
  }
  
  .metric-label {
    font-size: 15px;
  }
  
  .metric-value {
    font-size: 24px;
  }
  
  .dividend-item {
    padding: 14px;
  }
  
  .dividend-amount {
    font-size: 18px;
  }
}
</style>