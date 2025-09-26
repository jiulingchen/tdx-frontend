import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

export function useKlineChartPreview() {
  const router = useRouter()

  // 模拟数据
  const symbol = ref('000001')
  const stockName = ref('平安银行')
  const kCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>('day')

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

  onMounted(() => {
    // K线图预览页面已加载
  })

  return {
    // 响应式数据
    symbol,
    stockName,
    kCategory,
    mockBars,
    
    // 方法
    generateMockBars,
    goBack,
    handleCategoryChange
  }
}