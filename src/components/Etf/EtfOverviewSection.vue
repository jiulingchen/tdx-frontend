<template>
  <div class="etf-overview-section">
    <div class="section-header">
      <h3 class="section-title">
        <el-icon class="title-icon"><TrendCharts /></el-icon>
        ETF市场概览
      </h3>
      <el-button 
        type="primary" 
        size="small" 
        :loading="loading"
        @click="handleRefresh"
      >
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>

    <div class="overview-content">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ overview.totalEtfs || 0 }}</div>
            <div class="stat-label">ETF总数</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ overview.avgChangePercent || 0 }}%</div>
            <div class="stat-label">平均涨跌幅</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ formatVolume(overview.totalVolume) }}</div>
            <div class="stat-label">总成交量</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ overview.risingCount || 0 }}</div>
            <div class="stat-label">上涨数量</div>
          </div>
        </div>
      </div>

      <div class="market-distribution">
        <h4 class="distribution-title">市场分布</h4>
        <div class="distribution-chart">
          <div class="distribution-item">
            <div class="distribution-label">上交所</div>
            <div class="distribution-bar">
              <div 
                class="distribution-fill sh-fill" 
                :style="{ width: `${overview.shPercentage || 0}%` }"
              ></div>
            </div>
            <div class="distribution-value">{{ overview.shCount || 0 }}</div>
          </div>
          <div class="distribution-item">
            <div class="distribution-label">深交所</div>
            <div class="distribution-bar">
              <div 
                class="distribution-fill sz-fill" 
                :style="{ width: `${overview.szPercentage || 0}%` }"
              ></div>
            </div>
            <div class="distribution-value">{{ overview.szCount || 0 }}</div>
          </div>
        </div>
      </div>

      <div class="top-categories">
        <h4 class="categories-title">热门分类</h4>
        <div class="categories-list">
          <el-tag 
            v-for="category in overview.topCategories" 
            :key="category.name"
            :type="getCategoryTagType(category.name)"
            size="small"
            class="category-tag"
          >
            {{ category.name }} ({{ category.count }})
          </el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  TrendCharts, 
  Refresh, 
  PieChart, 
  Money, 
  DataAnalysis 
} from '@element-plus/icons-vue'

interface EtfOverview {
  totalEtfs?: number
  avgChangePercent?: number
  totalVolume?: number
  risingCount?: number
  shCount?: number
  szCount?: number
  shPercentage?: number
  szPercentage?: number
  topCategories?: Array<{ name: string; count: number }>
}

interface Props {
  overview: EtfOverview
  loading?: boolean
}

interface Emits {
  (e: 'refresh'): void
}

// 直接解构props，避免声明未使用的props对象
const { overview, loading } = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<Emits>()

// 格式化成交量
const formatVolume = (volume: number | undefined): string => {
  if (!volume) return '0'
  
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(1)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(1)}万`
  }
  return volume.toString()
}

// 获取分类标签类型
const getCategoryTagType = (categoryName: string): string => {
  const typeMap: Record<string, string> = {
    '指数ETF': 'primary',
    '行业ETF': 'success',
    '主题ETF': 'warning',
    '债券ETF': 'info',
    '商品ETF': 'danger',
    '其他': 'default'
  }
  return typeMap[categoryName] || 'default'
}

// 刷新处理
const handleRefresh = () => {
  emit('refresh')
}
</script>

<style scoped>
.etf-overview-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  height: 100%;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.title-icon {
  color: #1890ff;
  font-size: 20px;
}

.overview-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #1890ff;
}

.stat-icon {
  width: 40px;
  height: 40px;
  background: #1890ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
  line-height: 1;
}

.market-distribution {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
}

.distribution-title {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.distribution-chart {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.distribution-label {
  width: 60px;
  font-size: 12px;
  color: #666;
}

.distribution-bar {
  flex: 1;
  height: 8px;
  background: #e8e8e8;
  border-radius: 4px;
  overflow: hidden;
}

.distribution-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.sh-fill {
  background: linear-gradient(90deg, #1890ff, #40a9ff);
}

.sz-fill {
  background: linear-gradient(90deg, #52c41a, #73d13d);
}

.distribution-value {
  width: 40px;
  text-align: right;
  font-size: 12px;
  font-weight: 600;
  color: #333;
}

.top-categories {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
}

.categories-title {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.categories-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-tag {
  margin: 0;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .distribution-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .distribution-label {
    width: auto;
  }
  
  .distribution-bar {
    width: 100%;
  }
  
  .distribution-value {
    width: auto;
    text-align: left;
  }
}
</style>
