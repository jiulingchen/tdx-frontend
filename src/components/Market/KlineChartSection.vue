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

    <!-- K线图表容器 -->
    <KlineChart
      :symbol="symbol"
      :name="name"
      :kCategory="localKCategory"
      :kAdjust="kAdjust"
      :bars="bars"
      :isDark="isDark"
      @update:kCategory="emit('update:kCategory', $event)"
      @fetch-kline="(s, m, c, a) => emit('fetch-kline', s, m, c, a)"
    />
  </el-card>
</template>

<script setup lang="ts">
import {TrendCharts} from '@element-plus/icons-vue'
import {useKlineChartSection} from '@/modules/market/KlineChartSection'
import '@/assets/styles/market/KlineChartSection.css'
import PeriodSelector from './KlineChartSection/PeriodSelector.vue'
import KlineChart from './KlineChartSection/KlineChart.vue'

const props = withDefaults(defineProps<{
  symbol?: string
  name?: string
  kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
  kAdjust?: 'none' | 'qfq' | 'hfq'
  bars?: any[]
  isDark?: boolean
}>(), {
  symbol: '',
  name: '',
  kCategory: 'day',
  kAdjust: 'none',
  bars: () => [],
  isDark: false
})

const emit = defineEmits<{
  (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void
  (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void
}>()

// 使用组合式函数
const {
  localKCategory,
  onCategoryChange
} = useKlineChartSection(props, emit)
</script>
















