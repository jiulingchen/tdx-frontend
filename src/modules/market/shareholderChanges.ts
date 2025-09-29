/**
 * 股东持股变动数据管理
 */

import { ref, computed, onMounted } from 'vue'
import { fetchShareholdersData } from './shareholdersApiManager'
import type { 
  ShareholderChangesData, 
  ShareholderChangesProps
} from './types/shareholderChangesTypes'

/**
 * 股东持股变动数据管理（响应式版本）
 * @param props 组件属性
 * @returns 持股变动数据和方法
 */
export function useShareholderChanges(props: ShareholderChangesProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ShareholderChangesData | null>(null)

  const fetchData = async () => {
    if (!props.symbol || !props.market) {
      error.value = '股票代码或市场信息缺失'
      return
    }

    // 立即设置loading状态
    loading.value = true
    error.value = null

    try {
      const result = await fetchShareholdersData(props.symbol, props.market, props.limit || 1) as any
      
      loading.value = result.loading
      error.value = result.error
      
      if (result.data?.shareholderChanges) {
        data.value = result.data.shareholderChanges
      } else if (result.data) {
        // 如果没有持股变动数据，设置默认值
        data.value = {
          changes: [],
          updateDate: '--',
          hasData: false
        }
      }
    } catch (err) {
      console.error('获取持股变动数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
      loading.value = false
    }
  }

  const refresh = async () => {
    await fetchData()
  }

  const hasData = computed(() => data.value && data.value.hasData)
  const isEmpty = computed(() => !loading.value && data.value && !data.value.hasData && !error.value)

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
