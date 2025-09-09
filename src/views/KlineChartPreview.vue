<template>
  <div class="preview-container">
    <el-page-header @back="goBack" title="返回">
      <template #content>
        <span class="preview-title">K线图组件预览</span>
      </template>
    </el-page-header>
    
    <div class="preview-content">
      <KlineChartSection 
        :symbol="symbol"
        :name="stockName"
        :k-category="kCategory"
        :bars="mockBars"
        :ind="indicators"
        :show-main-m-a="showMainMA"
        @update:k-category="handleCategoryChange"
        @update:ind="handleIndChange"
        @update:showMainMA="handleMainMAChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { TrendCharts } from '@element-plus/icons-vue'
import KlineChartSection from '../components/Market/KlineChartSection.vue'
import type { IndicatorConfig } from '../types/indicator'

const router = useRouter()

// 模拟数据
const symbol = ref('000001')
const stockName = ref('平安银行')
const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
const showMainMA = ref(true)

const indicators = ref<IndicatorConfig>({
  ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
  ema: { enabled: false, p: 20 },
  boll: { enabled: false, p: 20, k: 2 },
  macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
  rsi: { enabled: false, p: 14 }
})

// 生成模拟K线数据
const generateMockBars = () => {
  const bars = []
  const basePrice = 15.0
  const now = new Date()
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    const open = basePrice + (Math.random() - 0.5) * 2
    const close = open + (Math.random() - 0.5) * 2
    const high = Math.max(open, close) + Math.random() * 1.5
    const low = Math.min(open, close) - Math.random() * 1.5
    const volume = Math.floor(Math.random() * 1000000) + 500000
    
    bars.push({
      time: date.toISOString().split('T')[0],
      open: parseFloat(open.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      volume: volume
    })
  }
  
  return bars
}

const mockBars = ref<any[]>(generateMockBars())

const goBack = () => {
  router.go(-1)
}

const handleCategoryChange = (category: any) => {
  kCategory.value = category
  // 重新生成模拟数据以匹配不同的时间周期
  mockBars.value = generateMockBars()
}

const handleIndChange = (newInd: IndicatorConfig) => {
  indicators.value = { ...newInd }
}

const handleMainMAChange = (value: boolean) => {
  showMainMA.value = value
}

onMounted(() => {
  console.log('K线图预览页面已加载')
})
</script>

<style scoped>
.preview-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.preview-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.preview-content {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .preview-container {
    padding: 10px;
  }
}
</style>