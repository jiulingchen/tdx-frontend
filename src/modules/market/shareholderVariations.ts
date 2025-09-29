/**
 * 股东变化数据管理
 */

import { ref, computed, onMounted } from 'vue'
import { marketApi } from './marketApi'
import { parseShareholdersContent } from './parsers/shareholdersContentParser'
import type { 
  ShareholderVariationsData, 
  ShareholderVariationsProps, 
  ShareholderVariationsSectionData 
} from './types/shareholderVariationsTypes'

/**
 * 股东变化数据管理（响应式版本）
 * @param props 组件属性
 * @returns 股东变化数据和方法
 */
export function useShareholderVariations(props: ShareholderVariationsProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ShareholderVariationsData | null>(null)

  const fetchData = async () => {
    if (!props.symbol || !props.market) {
      error.value = '股票代码或市场信息缺失'
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await marketApi.getShareholders(
        props.symbol, 
        props.market, 
        props.limit || 1
      )

      if (response.data?.items?.[0]?.content) {
        const { shareholderVariations } = parseShareholdersContent(response.data.items[0].content)
        if (shareholderVariations) {
          data.value = shareholderVariations
        } else {
          // 如果解析返回null，说明没有找到相关数据，显示空状态而不是错误
          data.value = {
            variations: [],
            updateDate: new Date().toISOString().split('T')[0] || '--'
          }
        }
      } else {
        error.value = '未获取到股东变化数据'
      }
    } catch (err) {
      // 如果是请求被取消，不显示错误信息，但重新发起请求
      if (err && typeof err === 'object' && 'name' in err && err.name === 'CanceledError') {
        console.log('股东变化数据请求被取消，重新发起请求')
        // 延迟重新发起请求，避免立即重复
        setTimeout(() => {
          if (!loading.value) {
            fetchData()
          }
        }, 100)
        return
      }
      console.error('获取股东变化数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  const refresh = async () => {
    await fetchData()
  }

  const hasData = computed(() => data.value && data.value.variations.length > 0)
  const isEmpty = computed(() => !loading.value && !hasData.value && !error.value)

  // 自动获取数据
  onMounted(() => {
    fetchData()
  })

  return {
    loading,
    error,
    data,
    refresh,
    hasData,
    isEmpty,
    fetchData
  }
}
