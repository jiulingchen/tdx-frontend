/**
 * 控股股东与实际控制人数据管理
 */

import { ref, computed, onMounted } from 'vue'
import { marketApi } from './marketApi'
import { parseShareholdersContent } from './parsers/shareholdersContentParser'
import type { 
  ControllingShareholdersData, 
  ControllingShareholdersProps, 
  ControllingShareholdersSectionData 
} from './types/controllingShareholdersTypes'

/**
 * 控股股东数据管理
 * @param props 组件属性
 * @returns 控股股东数据和方法
 */
export function useControllingShareholders(props: ControllingShareholdersProps): ControllingShareholdersSectionData {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ControllingShareholdersData | null>(null)

  /**
   * 获取控股股东数据
   */
  const fetchControllingShareholdersData = async () => {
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
        const { controllingShareholders } = parseShareholdersContent(response.data.items[0].content)
        if (controllingShareholders) {
          data.value = controllingShareholders
        } else {
          error.value = '数据解析失败'
        }
      } else {
        error.value = '未获取到控股股东数据'
      }
    } catch (err) {
      console.error('获取控股股东数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchControllingShareholdersData()
  }

  // 计算属性
  const hasData = computed(() => data.value && (
    data.value.controllingShareholder.name !== '--' || 
    data.value.actualController.name !== '--'
  ))
  const isEmpty = computed(() => !loading.value && !hasData.value && !error.value)

  return {
    loading: loading.value,
    error: error.value,
    data: data.value,
    refresh,
    // 额外提供计算属性
    hasData: hasData.value,
    isEmpty: isEmpty.value,
    // 提供获取数据的方法
    fetchData: fetchControllingShareholdersData
  }
}

/**
 * 控股股东数据管理（响应式版本）
 * @param props 组件属性
 * @returns 控股股东数据和方法
 */
export function useControllingShareholdersReactive(props: ControllingShareholdersProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ControllingShareholdersData | null>(null)

  /**
   * 获取控股股东数据
   */
  const fetchControllingShareholdersData = async () => {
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
        const { controllingShareholders } = parseShareholdersContent(response.data.items[0].content)
        if (controllingShareholders) {
          data.value = controllingShareholders
        } else {
          error.value = '数据解析失败'
        }
      } else {
        error.value = '未获取到控股股东数据'
      }
    } catch (err) {
      // 如果是请求被取消，不显示错误信息，但重新发起请求
      if (err && typeof err === 'object' && 'name' in err && err.name === 'CanceledError') {
        // 延迟重新发起请求，避免立即重复
        setTimeout(() => {
          if (!loading.value) {
            fetchControllingShareholdersData()
          }
        }, 100)
        return
      }
      console.error('获取控股股东数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchControllingShareholdersData()
  }

  // 计算属性
  const hasData = computed(() => {
    if (!data.value) return false
    return (
      data.value.controllingShareholder.name !== '--' || 
      data.value.actualController.name !== '--'
    )
  })
  const isEmpty = computed(() => !loading.value && !hasData.value && !error.value)

  // 注意：onMounted需要在组件中调用，而不是在composable中

  

  return {
    loading,
    error,
    data,
    refresh,
    hasData,
    isEmpty,
    fetchData: fetchControllingShareholdersData
  }
}
