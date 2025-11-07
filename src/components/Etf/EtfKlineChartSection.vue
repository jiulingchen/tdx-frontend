<template>
  <div class="etf-kline-chart-section">
    <div class="chart-header">
      <div class="symbol-info">
        <h3>{{ chartName || symbol }}</h3>
        <span class="market-tag" :class="`market-${market.toLowerCase()}`">
          {{ market === 'SH' ? '上交所' : '深交所' }}
        </span>
      </div>
      <div class="chart-controls">
        <select v-model="selectedCategory" @change="onCategoryChange" class="category-select">
          <option value="1m">1分钟</option>
          <option value="5m">5分钟</option>
          <option value="15m">15分钟</option>
          <option value="30m">30分钟</option>
          <option value="60m">60分钟</option>
          <option value="day">日线</option>
          <option value="week">周线</option>
          <option value="month">月线</option>
        </select>
        <button @click="toggleRealtime" class="realtime-btn" :class="{ active: realtimeEnabled }">
          {{ realtimeEnabled ? '实时' : '历史' }}
        </button>
      </div>
    </div>
    
    <div class="chart-container">
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
        <button @click="retry" class="retry-btn">重试</button>
      </div>
      
      <div v-else-if="isEmpty" class="empty">
        <p>暂无数据</p>
      </div>
      
      <div v-else class="chart-wrapper">
        <KlineChart
          :bars="chartBars"
          :kCategory="selectedCategory"
          :name="chartName"
          :symbol="symbol"
          :market="market"
        />
      </div>
    </div>
    
    <div class="chart-info">
      <div class="info-item">
        <span class="label">数据量:</span>
        <span class="value">{{ chartBars.length }} 条</span>
      </div>
      <div class="info-item">
        <span class="label">连接状态:</span>
        <span class="value" :class="{ connected: wsConnected }">
          {{ wsConnected ? '已连接' : '未连接' }}
        </span>
      </div>
      <div class="info-item">
        <span class="label">数据源:</span>
        <span class="value">{{ realtimeEnabled ? '实时' : '历史' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import KlineChart from '@/components/Common/KlineChart/KlineChart.vue'

type KCategory = '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'

interface Props {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  initialCategory?: KCategory
  enableRealtime?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  initialCategory: 'day' as KCategory,
  enableRealtime: true
})

// 使用动态导入获取 composables，避免直接依赖
const useEtfMarketResult = ref<any>(null)
const useEtfRealtimeKlineResult = ref<any>(null)

// 初始化 composables（通过动态导入，避免直接依赖）
onMounted(async () => {
  const [etfMarketModule, etfRealtimeKlineModule] = await Promise.all([
    import('@/modules/etf/composables/useEtfMarket').catch(() => null),
    import('@/modules/etf/composables/useEtfRealtimeKline').catch(() => null)
  ])
  
  if (etfMarketModule?.useEtfMarket) {
    useEtfMarketResult.value = etfMarketModule.useEtfMarket()
  }
  
  if (etfRealtimeKlineModule?.useEtfRealtimeKline) {
    useEtfRealtimeKlineResult.value = etfRealtimeKlineModule.useEtfRealtimeKline({
      symbol: props.symbol,
      market: props.market,
      category: props.initialCategory,
      enabled: props.enableRealtime
    })
  }
})

// 使用ETF市场composable（使用可选链，避免未初始化时出错）
const { klineBars, klineName, loading, error, fetchKlineData, clearQuery } = useEtfMarketResult.value || {
  klineBars: ref([]),
  klineName: ref(''),
  loading: ref(false),
  error: ref(null),
  fetchKlineData: async () => {},
  clearQuery: () => {}
}

// 使用ETF实时K线composable（使用可选链，避免未初始化时出错）
const {
  bars: realtimeBars,
  name: wsName,
  loading: wsLoading,
  wsConnected,
  unsubscribe,
  resubscribe,
  updateParams,
  setEnabled
} = useEtfRealtimeKlineResult.value || {
  bars: ref([]),
  name: ref(''),
  loading: ref(false),
  wsConnected: ref(false),
  unsubscribe: () => {},
  resubscribe: () => {},
  updateParams: () => {},
  setEnabled: () => {}
}

// 本地状态
const selectedCategory = ref<KCategory>(props.initialCategory)
const realtimeEnabled = ref(props.enableRealtime)

// 计算属性
const chartName = computed(() => {
  return wsName.value || klineName.value || props.name || ''
})

const chartBars = computed(() => {
  if (realtimeEnabled.value && realtimeBars.value.length > 0) {
    return realtimeBars.value
  }
  return klineBars.value
})

const isEmpty = computed(() => {
  return !loading.value && !wsLoading.value && chartBars.value.length === 0
})

// 方法
const onCategoryChange = () => {
  if (realtimeEnabled.value) {
    updateParams(props.symbol, props.market, selectedCategory.value)
  } else {
    fetchKlineData(props.symbol, props.market, selectedCategory.value)
  }
}

const toggleRealtime = () => {
  realtimeEnabled.value = !realtimeEnabled.value
  setEnabled(realtimeEnabled.value)
  
  if (!realtimeEnabled.value) {
    // 切换到历史数据
    fetchKlineData(props.symbol, props.market, selectedCategory.value)
  }
}

const retry = () => {
  if (realtimeEnabled.value) {
    resubscribe()
  } else {
    fetchKlineData(props.symbol, props.market, selectedCategory.value)
  }
}

// 监听props变化
watch(() => [props.symbol, props.market], () => {
  if (realtimeEnabled.value) {
    updateParams(props.symbol, props.market, selectedCategory.value)
  } else {
    fetchKlineData(props.symbol, props.market, selectedCategory.value)
  }
})

// 组件挂载时获取初始数据
onMounted(() => {
  if (!realtimeEnabled.value) {
    fetchKlineData(props.symbol, props.market, selectedCategory.value)
  }
})

// 组件卸载时清理
onBeforeUnmount(() => {
  clearQuery()
  unsubscribe()
})
</script>

<style scoped>
.etf-kline-chart-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e8e8;
  background: #fafafa;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.symbol-info h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.market-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.market-tag.market-sh {
  background: #e3f2fd;
  color: #1976d2;
}

.market-tag.market-sz {
  background: #f3e5f5;
  color: #7b1fa2;
}

.chart-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.category-select {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  background: #fff;
  cursor: pointer;
}

.category-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.realtime-btn {
  padding: 6px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.realtime-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.realtime-btn.active {
  background: #1890ff;
  border-color: #1890ff;
  color: #fff;
}

.chart-container {
  position: relative;
  height: 400px;
  background: #fff;
}

.loading, .error, .empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.retry-btn {
  margin-top: 12px;
  padding: 8px 16px;
  border: 1px solid #1890ff;
  border-radius: 4px;
  background: #fff;
  color: #1890ff;
  cursor: pointer;
  transition: all 0.3s;
}

.retry-btn:hover {
  background: #1890ff;
  color: #fff;
}

.chart-wrapper {
  height: 100%;
  width: 100%;
}

.chart-info {
  display: flex;
  justify-content: space-around;
  padding: 12px 20px;
  background: #fafafa;
  border-top: 1px solid #e8e8e8;
  font-size: 12px;
  color: #666;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.info-item .label {
  font-weight: 500;
}

.info-item .value.connected {
  color: #52c41a;
}

.info-item .value:not(.connected) {
  color: #ff4d4f;
}
</style>
