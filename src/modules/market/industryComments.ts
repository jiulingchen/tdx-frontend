import { ref } from 'vue'
import { MarketApiService } from './marketApiService'
import { parseIndustryComments } from './parsers/industryCommentsParser'
import { isCanceledError } from '@/utils/errorHandling'
import type { IndustryCommentsData, IndustryCommentsProps } from './types/industryCommentsTypes'

/**
 * 业内点评数据管理
 */
export function useIndustryComments(props: IndustryCommentsProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<IndustryCommentsData | null>(null)

  /**
   * 获取业内点评数据
   */
  const fetchData = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const result = await MarketApiService.industryComments.getIndustryComments({
        symbol: props.symbol,
        market: props.market,
        limit: props.limit || 1
      })
      
      if (result.items && result.items.length > 0) {
        const item = result.items[0]
        if (item.content) {
          data.value = parseIndustryComments(item.content)
        } else {
          data.value = {
            investorInteractions: [],
            industryComments: []
          }
        }
      } else {
        data.value = {
          investorInteractions: [],
          industryComments: []
        }
      }
    } catch (err: any) {
      // 忽略请求取消错误（这是正常的去重机制）
      if (isCanceledError(err)) {
        return
      }
      
      console.error('获取业内点评数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
      data.value = null
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    data,
    fetchData
  }
}
