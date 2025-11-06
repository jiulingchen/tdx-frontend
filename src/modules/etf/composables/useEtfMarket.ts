import { ref, computed } from 'vue'
import http from '@/api/http'
import type { Schemas } from '@/types/generated/api-types'

export function useEtfMarket() {
  // 状态
  const klineBars = ref<Schemas.Bar[]>([])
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
      console.warn('ETF K线数据获取失败: 参数无效', { symbol, market })
      error.value = 'ETF代码和市场不能为空'
      return
    }

    loading.value = true
    error.value = null

    try {
      // 更新查询参数
      queryParams.value = { symbol, market, category, limit, adjust: adjust as 'none' | 'qfq' | 'hfq' }

      // 直接调用ETF专用的K线接口
      const response = await http.get('/api/etf/bars', {
        params: {
          symbol,
          market,
          category,
          limit,
          adjust
        },
        timeout: 30000
      })
      
      // 处理响应数据 - API返回格式: {symbol, market, category, count, bars, name}
      let responseData: any = null
      if (response?.data) {
        // 结构1: response.data 直接包含 bars 数组（标准格式）
        if (response.data.bars && Array.isArray(response.data.bars)) {
          responseData = response.data
        }
        // 结构2: response.data.data 包含 bars
        else if (response.data.data && response.data.data.bars && Array.isArray(response.data.data.bars)) {
          responseData = response.data.data
        }
        // 结构3: response.data 本身就是数组
        else if (Array.isArray(response.data)) {
          responseData = { bars: response.data }
        }
        // 结构4: 其他情况，直接使用 response.data
        else {
          responseData = response.data
        }
      } else if (response && typeof response === 'object' && 'bars' in response) {
        // 如果 response 本身就是数据对象（非AxiosResponse）
        const resp = response as any
        if (resp.bars && Array.isArray(resp.bars)) {
          responseData = resp
        } else {
          responseData = resp
        }
      } else {
        responseData = response
      }
      
      if (responseData && responseData.bars) {
        // 验证bars是否为数组
        if (!Array.isArray(responseData.bars)) {
          console.error('ETF K线数据格式错误: bars不是数组', responseData)
          error.value = 'K线数据格式错误'
          klineBars.value = []
          klineName.value = undefined
          return
        }

        // 数据质量检查
        if (responseData.bars.length > 0) {
          // 验证每个bar的数据结构
          const validBars = responseData.bars.filter((bar: any) => {
            return bar && typeof bar === 'object' && (bar.time || bar.timestamp)
          })
          
          if (validBars.length === 0) {
            console.warn('⚠️ ETF K线数据无效: 所有数据都缺少必要字段')
            error.value = 'K线数据无效'
            klineBars.value = []
            klineName.value = undefined
            return
          }
          
          if (validBars.length < responseData.bars.length) {
            console.warn('⚠️ ETF K线数据部分无效:', {
              total: responseData.bars.length,
              valid: validBars.length,
              invalid: responseData.bars.length - validBars.length
            })
          }
          
          const firstBar = validBars[0]
          const lastBar = validBars[validBars.length - 1]
          
          if (firstBar.time && lastBar.time) {
            const firstTime = new Date(firstBar.time).getTime()
            const lastTime = new Date(lastBar.time).getTime()
            
            if (isNaN(firstTime) || isNaN(lastTime)) {
              console.warn('⚠️ ETF K线数据时间格式错误:', {
                firstTime: firstBar.time,
                lastTime: lastBar.time
              })
            } else {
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
          
          klineBars.value = [...validBars] // 使用验证后的数据
        } else {
          console.warn('ETF K线数据为空', { symbol, market, category })
          klineBars.value = []
        }
        
        klineName.value = responseData.name // 从响应中获取名称
      } else {
        console.warn('ETF K线API返回空数据', { symbol, market, category, responseData })
        klineBars.value = []
        klineName.value = undefined
        error.value = '未获取到K线数据'
      }
    } catch (err: any) {
      // 如果是请求被取消（重复请求去重），静默处理
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED' || err?.message === 'canceled') {
        // 静默处理取消的请求，这是正常的去重行为
        return
      }
      console.error('获取ETF K线数据失败:', err, { symbol, market, category })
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
