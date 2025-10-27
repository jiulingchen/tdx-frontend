<template>
  <el-card class="kline-chart-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          <div class="header-info">
            <span class="header-title">K线图表</span>
            <div v-if="symbol" class="symbol-info">
              <span class="symbol-code">{{ symbol }}</span>
              <span v-if="name" class="symbol-name">{{ name }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 时间周期选择器 -->
    <PeriodSelector
      v-model="localKCategory"
      @change="onCategoryChange"
    />

    <!-- K线图表容器 -->
    <KlineChart
      :symbol="symbol"
      :name="name"
      :kCategory="localKCategory"
      :kAdjust="kAdjust"
      :bars="chartBars"
      :isDark="isDark"
      :enable-realtime="enableRealtime"
      @update:kCategory="emit('update:kCategory', $event)"
      @fetch-kline="(s: string, m: string, c: string, a: string) => emit('fetch-kline', s, m, c, a)"
    />
  </el-card>
</template>

<script setup lang="ts">
import { TrendCharts } from '@element-plus/icons-vue'
import { useKlineChartSection } from '@/components/Common/KlineChart/useKlineChartSection'
import type { KlineChartProps, KlineChartEmits } from './types'
import PeriodSelector from './PeriodSelector.vue'
import KlineChart from './KlineChart.vue'

const props = withDefaults(defineProps<KlineChartProps>(), {
  symbol: '',
  name: '',
  kCategory: 'day',
  kAdjust: 'none',
  bars: () => [],
  isDark: false,
  enableRealtime: false
})

const emit = defineEmits<KlineChartEmits>()

// 使用组合式函数
const {
  localKCategory,
  onCategoryChange,
  wsConnected,
  enableRealtime,
  chartBars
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
  animation: pulse 2s infinite;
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

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.symbol-code {
  font-weight: 600;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}

.symbol-name {
  font-weight: 500;
  color: #606266;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(64, 158, 255, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0);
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
  position: relative;
  animation: titleGlow 3s ease-in-out infinite alternate;
}

@keyframes titleGlow {
  0% {
    text-shadow: 0 0 2px rgba(64, 158, 255, 0.3);
  }
  100% {
    text-shadow: 0 0 8px rgba(64, 158, 255, 0.6);
  }
}

/* 响应式 */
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
  .card-header {
    margin-bottom: 12px;
  }
}

@media (max-width: 768px) {
  .header-title {
    font-size: 16px;
  }
  
  .header-icon {
    font-size: 18px;
    padding: 6px;
    width: 34px;
    height: 34px;
  }
  
  .symbol-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
}
</style>