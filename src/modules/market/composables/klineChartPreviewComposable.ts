import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { MarketApiService } from '../marketApiService'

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
      const response = await MarketApiService.kline.getKlineData({
        symbol: symbol.value,
        period: kCategory.value,
        limit: 100
      })

      if (response.success && response.data) {
        klineData.value = response.data
      } else {
        error.value = response.message || '获取K线数据失败'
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