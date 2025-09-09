<template>
  <el-card class="kline-chart-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <span class="header-title">K线图表</span>
        </div>
      </div>
    </template>

    <!-- 时间周期选择器 -->
    <PeriodSelector
      v-model="localKCategory"
      @change="onCategoryChange"
    />

    <!-- 指标控制器 -->
    <IndicatorControls
      :showMainMA="localShowMainMA"
      @toggle-indicator="onIndChange"
      @update:showMainMA="onMainMAChange"
    />

    <!-- K线图表容器 -->
    <KlineChart
      :symbol="symbol"
      :name="name"
      :kCategory="localKCategory"
      :kAdjust="kAdjust"
      :ind="localInd"
      :bars="bars"
      :isDark="isDark"
      :showMainMA="localShowMainMA"
      @update:kCategory="emit('update:kCategory', $event)"
      @update:ind="emit('update:ind', $event)"
      @fetch-kline="(s, m, c, a) => emit('fetch-kline', s, m, c, a)"
      @update:showMainMA="emit('update:showMainMA', $event)"
    />
  </el-card>
</template>

<script setup lang="ts">
import { TrendCharts } from '@element-plus/icons-vue'
import { useKlineChartSection } from '@/modules/market/KlineChartSection'
import '@/assets/styles/market/KlineChartSection.css'
import type { IndicatorConfig } from '../../types/indicator'
import PeriodSelector from './KlineChartSection/PeriodSelector.vue'
import KlineChart from './KlineChartSection/KlineChart.vue'
import IndicatorControls from './KlineChartSection/IndicatorControls.vue'

const props = withDefaults(defineProps<{
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  ind?: IndicatorConfig
  bars?: any[]
  isDark?: boolean
  showMainMA?: boolean
}>(), {
  symbol: '',
  name: '',
  kCategory: 'day',
  kAdjust: 'none',
  ind: () => ({
    ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
    ema: { enabled: false, p: 20 },
    boll: { enabled: false, p: 20, k: 2 },
    macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
    rsi: { enabled: false, p: 14 }
  }),
  bars: () => [],
  isDark: false,
  showMainMA: true
})

const emit = defineEmits<{
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'update:ind', value: IndicatorConfig): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
  (e: 'update:showMainMA', value: boolean): void
}>()

// 使用组合式函数
const {
  localKCategory,
  localInd,
  localShowMainMA,
  onCategoryChange,
  onMainMAChange,
  onIndChange
} = useKlineChartSection(props, emit)
</script>

<style scoped>
/* K线图卡片 */
.kline-chart-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: #ffffff;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.kline-chart-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #6495ed, #87ceeb);
  border-radius: 18px 18px 0 0;
  box-shadow: 0 2px 6px rgba(64, 158, 255, 0.4);
}

.kline-chart-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.kline-chart-card:hover::before {
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.6);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.header-icon::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(64, 158, 255, 0.2) 0%, transparent 70%);
  transform: rotate(30deg);
  animation: rotate 4s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #409eff, #6495ed, #87ceeb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-title {
    font-size: 18px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 8px;
    width: 38px;
    height: 38px;
  }
}

@media (max-width: 992px) {
  .header-title {
    font-size: 18px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 8px;
    width: 38px;
    height: 38px;
  }
}

@media (max-width: 768px) {
  .card-header {
    margin-bottom: 12px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-icon {
    font-size: 20px;
    padding: 8px;
    width: 38px;
    height: 38px;
  }
}

@media (max-width: 576px) {
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    font-size: 18px;
    padding: 6px;
    width: 34px;
    height: 34px;
  }
}

.ind-menu { 
  padding: 12px; 
  max-width: 420px; 
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.ind-section { 
  padding: 8px 0; 
}

.ind-row { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
  flex-wrap: wrap; 
  padding: 6px 0;
}

.ind-row span {
  font-weight: 600;
  color: #606266;
  min-width: 60px;
}
</style>