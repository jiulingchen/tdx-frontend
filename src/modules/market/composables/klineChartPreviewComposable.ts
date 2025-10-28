import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { marketService } from '../market'

export function useKlineChartPreview() {
  const router = useRouter()

  // 响应式数据
  const symbol = ref('000001')
  const stockName = ref('平安银行')
  const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')
  const loading = ref(false)
  const error = ref<string | null>(null)
  const klineData = ref<any[]>([])

  // 获取K线数据
  const fetchKlineData = async () => {
    if (!symbol.value) return

    loading.value = true
    error.value = null

    try {
      // 使用 marketService.getKline 方法获取K线数据
      // 需要确定市场类型，这里假设是深圳市场
      const market: 'SH' | 'SZ' = 'SZ'
      const response = await marketService.getKline(symbol.value, market, kCategory.value, 100)

      if (response && response.data) {
        klineData.value = response.data
      } else if (response && Array.isArray(response)) {
        // 如果直接返回数组数据
        klineData.value = response
      } else {
        error.value = '获取K线数据失败'
      }
    } catch (err: any) {
      error.value = err.message || '获取K线数据失败'
    } finally {
      loading.value = false
    }
  }

  const goBack = () => {
    router.go(-1)
  }

  const handleCategoryChange = (category: any) => {
    kCategory.value = category
    fetchKlineData()
  }

  // 计算属性
  const hasData = computed(() => klineData.value.length > 0)

  onMounted(() => {
    fetchKlineData()
  })

  return {
    // 响应式数据
    symbol,
    stockName,
    kCategory,
    klineData,
    loading,
    error,
    hasData,
    
    // 方法
    goBack,
    handleCategoryChange,
    fetchKlineData
  }
}