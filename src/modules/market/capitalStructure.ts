import { ref } from 'vue'
import { marketApi } from './marketApi'
import { parseCapitalStructureData } from './parsers'
import type { CompleteCapitalStructureData } from './types/capitalStructureTypes'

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
            parsedData.incentives.plans.forEach((_plan, _index) => {
              // TODO: 处理每个股权激励计划
              // 可以在这里添加计划验证、数据清理或其他处理逻辑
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