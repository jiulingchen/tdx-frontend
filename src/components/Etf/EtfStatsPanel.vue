<template>
  <div class="etf-stats-panel">
    <el-card class="stats-card" shadow="hover">
      <template #header>
        <div class="stats-header">
          <h4>ETF统计</h4>
          <el-button size="small" type="text" @click="refreshStats">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <div class="stats-content">
        <!-- 市场概览 -->
        <div class="stats-section">
          <h5>市场概览</h5>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ stats.totalCount }}</div>
              <div class="stat-label">总数量</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ stats.shCount }}</div>
              <div class="stat-label">上交所</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ stats.szCount }}</div>
              <div class="stat-label">深交所</div>
            </div>
          </div>
        </div>

        <!-- 涨跌统计 -->
        <div class="stats-section">
          <h5>涨跌统计</h5>
          <div class="stats-grid">
            <div class="stat-item positive">
              <div class="stat-value">{{ stats.upCount }}</div>
              <div class="stat-label">上涨</div>
            </div>
            <div class="stat-item negative">
              <div class="stat-value">{{ stats.downCount }}</div>
              <div class="stat-label">下跌</div>
            </div>
            <div class="stat-item neutral">
              <div class="stat-value">{{ stats.unchangedCount }}</div>
              <div class="stat-label">平盘</div>
            </div>
          </div>
        </div>

        <!-- 价格统计 -->
        <div class="stats-section">
          <h5>价格统计</h5>
          <div class="price-stats">
            <div class="price-item">
              <span class="price-label">最高价:</span>
              <span class="price-value">{{ formatPrice(stats.maxPrice) }}</span>
            </div>
            <div class="price-item">
              <span class="price-label">最低价:</span>
              <span class="price-value">{{ formatPrice(stats.minPrice) }}</span>
            </div>
            <div class="price-item">
              <span class="price-label">平均价:</span>
              <span class="price-value">{{ formatPrice(stats.avgPrice) }}</span>
            </div>
          </div>
        </div>

        <!-- 成交量统计 -->
        <div class="stats-section">
          <h5>成交量统计</h5>
          <div class="volume-stats">
            <div class="volume-item">
              <span class="volume-label">总成交量:</span>
              <span class="volume-value">{{ formatVolume(stats.totalVolume) }}</span>
            </div>
            <div class="volume-item">
              <span class="volume-label">平均成交量:</span>
              <span class="volume-value">{{ formatVolume(stats.avgVolume) }}</span>
            </div>
          </div>
        </div>

        <!-- 分类统计 -->
        <div class="stats-section">
          <h5>分类统计</h5>
          <div class="category-stats">
            <div
              v-for="(count, category) in stats.categoryCount"
              :key="category"
              class="category-item"
            >
              <span class="category-label">{{ category }}:</span>
              <span class="category-value">{{ count }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

interface EtfStats {
  totalCount: number
  shCount: number
  szCount: number
  upCount: number
  downCount: number
  unchangedCount: number
  maxPrice: number
  minPrice: number
  avgPrice: number
  totalVolume: number
  avgVolume: number
  categoryCount: Record<string, number>
}

interface Props {
  items?: any[]
  loading?: boolean
}

interface Emits {
  (e: 'refresh'): void
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  loading: false
})

const emit = defineEmits<Emits>()

// 计算统计数据
const stats = computed<EtfStats>(() => {
  const items = props.items || []
  
  if (items.length === 0) {
    return {
      totalCount: 0,
      shCount: 0,
      szCount: 0,
      upCount: 0,
      downCount: 0,
      unchangedCount: 0,
      maxPrice: 0,
      minPrice: 0,
      avgPrice: 0,
      totalVolume: 0,
      avgVolume: 0,
      categoryCount: {}
    }
  }

  // 基础统计
  const totalCount = items.length
  const shCount = items.filter(item => item.market === 'SH').length
  const szCount = items.filter(item => item.market === 'SZ').length

  // 涨跌统计
  const upCount = items.filter(item => item.changePercent > 0).length
  const downCount = items.filter(item => item.changePercent < 0).length
  const unchangedCount = items.filter(item => item.changePercent === 0).length

  // 价格统计
  const prices = items.map(item => item.lastPrice || 0).filter(price => price > 0)
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0
  const avgPrice = prices.length > 0 ? prices.reduce((sum, price) => sum + price, 0) / prices.length : 0

  // 成交量统计
  const volumes = items.map(item => item.volume || 0).filter(volume => volume > 0)
  const totalVolume = volumes.reduce((sum, volume) => sum + volume, 0)
  const avgVolume = volumes.length > 0 ? totalVolume / volumes.length : 0

  // 分类统计
  const categoryCount: Record<string, number> = {}
  items.forEach(item => {
    const category = item.category || '其他'
    categoryCount[category] = (categoryCount[category] || 0) + 1
  })

  return {
    totalCount,
    shCount,
    szCount,
    upCount,
    downCount,
    unchangedCount,
    maxPrice,
    minPrice,
    avgPrice,
    totalVolume,
    avgVolume,
    categoryCount
  }
})

// 方法
const refreshStats = () => {
  emit('refresh')
}

const formatPrice = (price: number) => {
  return price.toFixed(3)
}

const formatVolume = (volume: number) => {
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(1)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(1)}万`
  }
  return volume.toString()
}
</script>

<style scoped>
.etf-stats-panel {
  width: 100%;
}

.stats-card {
  border-radius: 12px;
  overflow: hidden;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-section h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  border-radius: 8px;
  background: #f8f9fa;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.stat-item.positive .stat-value {
  color: #f56c6c;
}

.stat-item.negative .stat-value {
  color: #67c23a;
}

.stat-item.neutral .stat-value {
  color: #909399;
}

.price-stats,
.volume-stats,
.category-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.price-item,
.volume-item,
.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.price-label,
.volume-label,
.category-label {
  font-size: 12px;
  color: #666;
}

.price-value,
.volume-value,
.category-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .price-item,
  .volume-item,
  .category-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
