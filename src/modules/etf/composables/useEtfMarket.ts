import { ref, computed } from 'vue'
import { useBarStore } from '@/stores'
import type { Schemas } from '@/types/generated/api-types'

export function useEtfMarket() {
  const barStore = useBarStore()
  
  // 状态
  const klineBars = ref<Schemas['Bar'][]>([])
  const klineName = ref<string | undefined>(undefined)
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // 查询参数
  const queryParams = ref({
    symbol: '',
    market: 'SH' as 'SH' | 'SZ',
    category: 'day',
    limit: 200,
    adjust: 'none' as 'none' | 'qfq' | 'hfq'
  })

  // 计算属性
  const hasData = computed(() => klineBars.value.length > 0)
  const isEmpty = computed(() => !loading.value && klineBars.value.length === 0)

  // 获取ETF K线数据
  const fetchKlineData = async (symbol: string, market: 'SH' | 'SZ', category: string = 'day', limit: number = 200, adjust: string = 'none') => {
    if (!symbol || !market) {
      error.value = 'ETF代码和市场不能为空'
      return
    }

    loading.value = true
    error.value = null

    try {
      // 更新查询参数
      queryParams.value = { symbol, market, category, limit, adjust: adjust as 'none' | 'qfq' | 'hfq' }

      // 调用API获取数据
      const response = await barStore.fetchBars(symbol, market, category, limit, adjust)
      
      if (response && response.bars) {
        // 数据质量检查
        if (response.bars.length > 0) {
          const firstBar = response.bars[0]
          const lastBar = response.bars[response.bars.length - 1]
          
          if (firstBar.time && lastBar.time) {
            const firstTime = new Date(firstBar.time).getTime()
            const lastTime = new Date(lastBar.time).getTime()
            const timeDiffMinutes = (lastTime - firstTime) / (1000 * 60)
            
            if (timeDiffMinutes < 1) {
              console.warn('⚠️ ETF K线数据质量警告：', {
                category,
                timeRange: `${firstBar.time} 到 ${lastBar.time}`,
                timeDiffMinutes: timeDiffMinutes.toFixed(2),
                message: '所有K线数据都在1分钟内，可能是后端数据问题'
              })
            }
          }
        }
        
        klineBars.value = [...response.bars] // 创建新数组引用
        klineName.value = response.name // 从响应中获取名称
      } else {
        klineBars.value = []
        klineName.value = undefined
      }
    } catch (err: any) {
      console.error('获取ETF K线数据失败:', err)
      error.value = err?.message || '获取ETF K线数据失败'
      klineBars.value = []
      klineName.value = undefined
    } finally {
      loading.value = false
    }
  }

  // 清空查询
  const clearQuery = () => {
    queryParams.value = {
      symbol: '',
      market: 'SH',
      category: 'day',
      limit: 200,
      adjust: 'none'
    }
    klineBars.value = []
    klineName.value = undefined
    error.value = null
    loading.value = false
  }

  // 更新查询参数
  const updateQuery = (newParams: Partial<typeof queryParams.value>) => {
    Object.assign(queryParams.value, newParams)
  }

  return {
    // 状态
    klineBars,
    klineName,
    loading,
    error,
    queryParams,
    
    // 计算属性
    hasData,
    isEmpty,
    
    // 方法
    fetchKlineData,
    clearQuery,
    updateQuery
  }
}
