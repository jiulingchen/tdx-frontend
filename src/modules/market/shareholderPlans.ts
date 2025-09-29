/**
 * 股东增减持计划数据管理
 */

import { ref, computed, onMounted } from 'vue'
import { fetchShareholdersData } from './shareholdersApiManager'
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

    try {
      const result = await fetchShareholdersData(props.symbol, props.market, props.limit || 1)
      
      loading.value = result.loading
      error.value = result.error
      
      if (result.data?.shareholderPlans) {
        data.value = result.data.shareholderPlans
      } else if (result.data) {
        // 如果没有股东计划数据，设置默认值
        data.value = {
          plans: [],
          totalPlans: 0,
          increasePlans: 0,
          decreasePlans: 0,
          completedPlans: 0,
          updateDate: new Date().toISOString().split('T')[0] || '--'
        }
      }
    } catch (err) {
      console.error('获取增减持计划数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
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
