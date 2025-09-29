/**
 * 股东研究数据管理
 */

import { ref, computed } from 'vue'
import { marketApi } from './marketApi'
import { parseShareholdersData } from './parsers/shareholdersParser'
import type { 
  ShareholdersData, 
  ShareholdersSectionProps, 
  ShareholdersSectionData 
} from './types/shareholdersTypes'

/**
 * 股东研究数据管理
 * @param props 组件属性
 * @returns 股东研究数据和方法
 */
export function useShareholders(props: ShareholdersSectionProps): ShareholdersSectionData {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ShareholdersData | null>(null)

  /**
   * 获取股东研究数据
   */
  const fetchShareholdersData = async () => {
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

      if (response.data?.content) {
        const parsedData = parseShareholdersData(response.data.content)
        if (parsedData) {
          data.value = parsedData
        } else {
          error.value = '数据解析失败'
        }
      } else {
        error.value = '未获取到股东数据'
      }
    } catch (err) {
      console.error('获取股东研究数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchShareholdersData()
  }

  // 计算属性
  const hasData = computed(() => data.value && data.value.shareholders.length > 0)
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
    fetchData: fetchShareholdersData
  }
}

/**
 * 股东研究数据管理（响应式版本）
 * @param props 组件属性
 * @returns 股东研究数据和方法
 */
export function useShareholdersReactive(props: ShareholdersSectionProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ShareholdersData | null>(null)

  /**
   * 获取股东研究数据
   */
  const fetchShareholdersData = async () => {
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

      if (response.data?.content) {
        const parsedData = parseShareholdersData(response.data.content)
        if (parsedData) {
          data.value = parsedData
        } else {
          error.value = '数据解析失败'
        }
      } else {
        error.value = '未获取到股东数据'
      }
    } catch (err) {
      console.error('获取股东研究数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchShareholdersData()
  }

  // 计算属性
  const hasData = computed(() => data.value && data.value.shareholders.length > 0)
  const isEmpty = computed(() => !loading.value && !hasData.value && !error.value)

  return {
    loading,
    error,
    data,
    refresh,
    hasData,
    isEmpty,
    fetchData: fetchShareholdersData
  }
}
