/**
 * 股东增减持计划数据管理
 */

import { ref, computed, onMounted } from 'vue'
import { marketApi } from './marketApi'
import { parseShareholdersContent } from './parsers/shareholdersContentParser'
import type { 
  ShareholderPlansData, 
  ShareholderPlansProps, 
  ShareholderPlansSectionData 
} from './types/shareholderPlansTypes'

/**
 * 股东增减持计划数据管理（响应式版本）
 * @param props 组件属性
 * @returns 增减持计划数据和方法
 */
export function useShareholderPlans(props: ShareholderPlansProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ShareholderPlansData | null>(null)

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
        const { shareholderPlans } = parseShareholdersContent(response.data.items[0].content)
        if (shareholderPlans) {
          data.value = shareholderPlans
        } else {
          // 如果解析返回null，说明没有找到相关数据，显示空状态而不是错误
          data.value = {
            plans: [],
            totalPlans: 0,
            increasePlans: 0,
            decreasePlans: 0,
            completedPlans: 0,
            updateDate: new Date().toISOString().split('T')[0] || '--'
          }
        }
      } else {
        error.value = '未获取到增减持计划数据'
      }
    } catch (err) {
      // 如果是请求被取消，不显示错误信息，但重新发起请求
      if (err && typeof err === 'object' && 'name' in err && err.name === 'CanceledError') {
        console.log('增减持计划数据请求被取消，重新发起请求')
        // 延迟重新发起请求，避免立即重复
        setTimeout(() => {
          if (!loading.value) {
            fetchData()
          }
        }, 100)
        return
      }
      console.error('获取增减持计划数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  const refresh = async () => {
    await fetchData()
  }

  const hasData = computed(() => data.value && data.value.plans.length > 0)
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
