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
      console.log('API响应:', response)
      
      if (response && response.data && response.data.items && response.data.items.length > 0) {
        const content = response.data.items[0].content
        console.log('原始数据内容长度:', content.length)
        console.log('原始数据内容前1000字符:', content.substring(0, 1000))
        console.log('原始数据内容后1000字符:', content.substring(Math.max(0, content.length - 1000)))
        
        const parsedData = parseCapitalStructureData(content)
        capitalStructureData.value = parsedData
        console.log('解析后的数据:', parsedData)
        
        // 特别检查股权激励数据
        if (parsedData.incentives) {
          console.log('股权激励数据详情:', parsedData.incentives)
          if (parsedData.incentives.plans) {
            console.log('股权激励方案数量:', parsedData.incentives.plans.length)
            parsedData.incentives.plans.forEach((plan, index) => {
              console.log(`方案 ${index + 1}:`, plan)
            })
          }
        }
      } else {
        console.log('没有数据或数据格式不正确:', response)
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