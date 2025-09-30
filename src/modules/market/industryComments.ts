import { ref, computed } from 'vue'
import { parseIndustryComments } from './parsers/industryCommentsParser'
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
      const response = await fetch(
        `http://localhost:8000/api/market/industry-comments?symbol=${props.symbol}&market=${props.market}&limit=${props.limit || 1}`
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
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
    } catch (err) {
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
