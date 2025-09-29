/**
 * 资本运作数据管理
 */

import { ref, computed } from 'vue'
import { marketApi } from './marketApi'
import { parseCapitalOperationsContent } from './parsers/capitalOperationsParser'
import type { 
  CapitalOperationsData, 
  CapitalOperationsProps 
} from './types/capitalOperationsTypes'

/**
 * 资本运作数据管理
 * @param props 组件属性
 * @returns 资本运作数据和方法
 */
export function useCapitalOperations(props: CapitalOperationsProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<CapitalOperationsData | null>(null)

  /**
   * 获取资本运作数据
   */
  const fetchCapitalOperations = async (symbol: string, market: string) => {
    if (!symbol || !market) {
      error.value = '股票代码或市场信息缺失'
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await marketApi.getCapitalOperations(symbol, market, 1)

      if (response.data?.items?.[0]?.content) {
        const parsedData = parseCapitalOperationsContent(response.data.items[0].content)
        if (parsedData) {
          data.value = parsedData
        } else {
          error.value = '数据解析失败'
        }
      } else {
        error.value = '未获取到资本运作数据'
      }
    } catch (err) {
      console.error('获取资本运作数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    if (props.symbol && props.market) {
      await fetchCapitalOperations(props.symbol, props.market)
    }
  }

  // 计算属性
  const hasData = computed(() => data.value && (
    data.value.fundingSource?.length > 0 ||
    data.value.projectInvestment?.length > 0 ||
    data.value.equityInvestment?.length > 0 ||
    data.value.equityTransfer?.length > 0 ||
    data.value.mergerAcquisition?.length > 0 ||
    data.value.assetSale?.length > 0 ||
    data.value.equityPledge?.length > 0 ||
    data.value.equityFreeze?.length > 0 ||
    data.value.shareRepurchase?.length > 0 ||
    data.value.majorGuarantee?.length > 0
  ))
  
  const isEmpty = computed(() => !loading.value && !hasData.value && !error.value)

  return {
    capitalOperationsData: data,
    loading,
    error,
    hasData,
    isEmpty,
    refresh,
    fetchCapitalOperations
  }
}
