<template>
  <div class="latest-tip-section">
    <h4 class="section-title">关键指标摘要</h4>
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

<script src="./MetricsSummary/index.js"></script>

<style scoped src="./MetricsSummary/index.css"></style>