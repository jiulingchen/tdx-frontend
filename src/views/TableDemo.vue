<template>
  <div class="table-demo">
    <el-card>
      <template #header>
        <div class="header">
          <span>{{ t('table.title') }}</span>
          <LanguageSwitcher class="ml8" />
        </div>
      </template>
      
      <!-- 调试信息 -->
      <div v-if="showDebug" style="background: #f0f9ff; padding: 12px; border-radius: 6px; margin-bottom: 16px; font-size: 12px;">
        <strong>调试信息:</strong>
        <div>当前语言: {{ currentLocale }}</div>
        <div>翻译加载状态: {{ i18nStore.isLoading ? '加载中...' : '已加载' }}</div>
        <div>翻译错误: {{ i18nStore.error || '无' }}</div>
        <div>已加载包: {{ loadedPacks.join(', ') }}</div>
      </div>
      
      <DataTable :rows="rows" :columns="columns" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useI18nStore } from '../stores/i18n'
import DataTable from '../components/DataTable.vue'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

const { t, locale } = useI18n()
const i18nStore = useI18nStore()

// 调试模式
const showDebug = ref(import.meta.env.DEV)

// 当前语言
const currentLocale = computed(() => locale.value)

// 已加载的翻译包
const loadedPacks = computed(() => i18nStore.getLoadedPacks())

// 使用computed确保翻译正确加载
const rows = computed(() => Array.from({ length: 137 }, (_, i) => ({
  id: i + 1,
  symbol: '000' + String(100 + i),
  name: `${t('table.name')}-${i + 1}`,
  price: (10 + Math.random() * 5).toFixed(2),
  volume: Math.floor(1e6 * Math.random()),
  change: (Math.random() - 0.5).toFixed(2),
  changePercent: ((Math.random() - 0.5) * 10).toFixed(2) + '%',
  market: i % 3 === 0 ? 'CN' : i % 3 === 1 ? 'US' : 'HK',
  sector: ['Technology', 'Finance', 'Healthcare', 'Energy', 'Consumer'][i % 5],
  cap: (Math.random() * 1000).toFixed(0) + 'B',
  pe: (Math.random() * 50 + 5).toFixed(1),
  pb: (Math.random() * 5 + 0.5).toFixed(2),
  dividend: (Math.random() * 5).toFixed(2) + '%',
  yield: (Math.random() * 10).toFixed(2) + '%',
  return: (Math.random() * 20 - 10).toFixed(2) + '%',
  risk: (Math.random() * 30).toFixed(1),
  volatility: (Math.random() * 50).toFixed(1) + '%',
  beta: (Math.random() * 2 + 0.5).toFixed(2),
  alpha: (Math.random() * 10 - 5).toFixed(2),
  sharpe: (Math.random() * 3 - 1).toFixed(2),
  sortino: (Math.random() * 4 - 1).toFixed(2),
  maxDrawdown: (Math.random() * 30).toFixed(1) + '%',
  calmar: (Math.random() * 2).toFixed(2),
  information: (Math.random() * 2 - 1).toFixed(2),
  treynor: (Math.random() * 5).toFixed(2),
  jensen: (Math.random() * 10 - 5).toFixed(2),
  tracking: (Math.random() * 10).toFixed(1) + '%',
  correlation: (Math.random() * 2 - 1).toFixed(2),
  covariance: (Math.random() * 100).toFixed(2),
  variance: (Math.random() * 50).toFixed(2),
  stdDev: (Math.random() * 10).toFixed(2),
  mean: (Math.random() * 20).toFixed(2),
  median: (Math.random() * 20).toFixed(2),
  mode: (Math.random() * 20).toFixed(2),
  range: (Math.random() * 10).toFixed(2),
  quartile: (Math.random() * 20).toFixed(2),
  percentile: (Math.random() * 100).toFixed(1),
  skewness: (Math.random() * 4 - 2).toFixed(2),
  kurtosis: (Math.random() * 10 - 5).toFixed(2)
})))

const columns = computed(() => [
  { key: 'id', title: t('table.id'), width: 80 },
  { key: 'symbol', title: t('table.symbol'), width: 120 },
  { key: 'name', title: t('table.name'), width: 180 },
  { key: 'price', title: t('table.price'), width: 120 },
  { key: 'volume', title: t('table.volume'), width: 140 },
  { key: 'change', title: t('table.change'), width: 120 },
  { key: 'changePercent', title: t('table.changePercent'), width: 120 },
  { key: 'market', title: t('table.market'), width: 100 },
  { key: 'sector', title: t('table.sector'), width: 120 },
  { key: 'cap', title: t('table.cap'), width: 120 },
  { key: 'pe', title: t('table.pe'), width: 100 },
  { key: 'pb', title: t('table.pb'), width: 100 },
  { key: 'dividend', title: t('table.dividend'), width: 120 },
  { key: 'yield', title: t('table.yield'), width: 120 },
  { key: 'return', title: t('table.return'), width: 120 },
  { key: 'risk', title: t('table.risk'), width: 100 },
  { key: 'volatility', title: t('table.volatility'), width: 120 },
  { key: 'beta', title: t('table.beta'), width: 100 },
  { key: 'alpha', title: t('table.alpha'), width: 100 },
  { key: 'sharpe', title: t('table.sharpe'), width: 120 },
  { key: 'sortino', title: t('table.sortino'), width: 120 },
  { key: 'maxDrawdown', title: t('table.maxDrawdown'), width: 140 },
  { key: 'calmar', title: t('table.calmar'), width: 120 },
  { key: 'information', title: t('table.information'), width: 140 },
  { key: 'treynor', title: t('table.treynor'), width: 120 },
  { key: 'jensen', title: t('table.jensen'), width: 120 },
  { key: 'tracking', title: t('table.tracking'), width: 140 },
  { key: 'correlation', title: t('table.correlation'), width: 120 },
  { key: 'covariance', title: t('table.covariance'), width: 120 },
  { key: 'variance', title: t('table.variance'), width: 120 },
  { key: 'stdDev', title: t('table.stdDev'), width: 120 },
  { key: 'mean', title: t('table.mean'), width: 100 },
  { key: 'median', title: t('table.median'), width: 100 },
  { key: 'mode', title: t('table.mode'), width: 100 },
  { key: 'range', title: t('table.range'), width: 100 },
  { key: 'quartile', title: t('table.quartile'), width: 120 },
  { key: 'percentile', title: t('table.percentile'), width: 120 },
  { key: 'skewness', title: t('table.skewness'), width: 120 },
  { key: 'kurtosis', title: t('table.kurtosis'), width: 120 }
])

onMounted(async () => {
  console.log('🚀 TableDemo component mounted')
  console.log('🌐 Current locale:', locale.value)
  console.log('📦 i18nStore state:', {
    currentLocale: i18nStore.currentLocale,
    isLoading: i18nStore.isLoading,
    error: i18nStore.error
  })
  
  // 加载表格相关的翻译
  try {
    console.log('📥 Loading table translations...')
    await i18nStore.loadRouteMessagesForRoute('table')
    console.log('✅ Table translations loaded successfully')
    
    // 验证翻译是否正确加载
    const testKey = 'table.title'
    const translatedValue = t(testKey)
    console.log(`🔍 Translation test - ${testKey}: "${translatedValue}"`)
    
    if (translatedValue === testKey) {
      console.warn('⚠️ Translation not working properly')
    } else {
      console.log('✅ Translation working correctly')
    }
    
  } catch (error) {
    console.error('❌ Failed to load table translations:', error)
  }
})
</script>

<style scoped>
.table-demo { padding: 8px; }
.header { 
  display: flex; 
  align-items: center; 
  justify-content: space-between;
  font-weight: 600; 
}
.ml8 { margin-left: 8px; }
</style>
