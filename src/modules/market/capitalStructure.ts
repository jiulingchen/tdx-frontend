import { ref, computed } from 'vue'
import { marketApi } from './marketApi'
import { parseCapitalStructureData } from './parsers'
import type { CompleteCapitalStructureData, CapitalStructureProps } from './types/capitalStructureTypes'

// 重新导出类型以保持向后兼容
export type { CompleteCapitalStructureData as CapitalStructureData, CapitalStructureProps } from './types/capitalStructureTypes'

export function useCapitalStructure() {
  const capitalStructureData = ref<CompleteCapitalStructureData>({
    structure: null,
    changes: null,
    restricted: null,
    incentives: null
  })

  const loading = ref(false)

  const fetchCapitalStructure = async (symbol: string, market: 'SH' | 'SZ', limit: number = 5) => {
    loading.value = true
    try {
      const response = await marketApi.getCapitalStructure(symbol, market, limit)
      if (response && response.data && response.data.items && response.data.items.length > 0) {
        const content = response.data.items[0].content
        const parsedData = parseCapitalStructureData(content)
        capitalStructureData.value = parsedData
        // 特别检查股权激励数据
        if (parsedData.incentives) {
          if (parsedData.incentives.plans) {
            parsedData.incentives.plans.forEach((plan, index) => {
              // 处理每个计划
            })
          }
        }
      } else {
        capitalStructureData.value = {
          structure: null,
          changes: null,
          restricted: null,
          incentives: null
        }
      }
    } catch (error) {
      console.error('获取股本结构数据失败:', error)
    } finally {
      loading.value = false
    }
  }

  return {
    capitalStructureData,
    loading,
    fetchCapitalStructure
  }
}