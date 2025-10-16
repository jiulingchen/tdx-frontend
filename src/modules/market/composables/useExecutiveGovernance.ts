/**
 * 高层治理数据管理 Composable
 */
import { ref, computed } from 'vue'
import { MarketApiService } from '../marketApiService'
import { parseExecutiveGovernance } from '../parsers/executiveGovernanceParser'
import type { 
  ExecutiveGovernanceData, 
  ExecutiveGovernanceSectionData,
  ExecutiveGovernanceSectionProps 
} from '../types/executiveGovernanceTypes'

/**
 * 使用高层治理数据
 */
export function useExecutiveGovernance(props: ExecutiveGovernanceSectionProps): ExecutiveGovernanceSectionData {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<ExecutiveGovernanceData | null>(null)

  /**
   * 获取高层治理数据
   */
  const fetchData = async () => {
    if (!props.symbol || !props.market) {
      error.value = '股票代码和市场参数不能为空'
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await MarketApiService.executiveGovernance.getExecutiveGovernance({
        symbol: props.symbol,
        market: props.market,
        limit: props.limit || 1
      })

      if (response.success && response.data?.content) {
        data.value = parseExecutiveGovernance(response.data.content)
      } else if (response.success && !response.data?.content) {
        // API返回成功但content为空，返回空数据而不是错误
        const emptyData = {
          symbol: props.symbol || '',
          companyName: '',
          updateDate: '',
          executives: [],
          boardMembers: [],
          supervisoryMembers: [],
          boardSize: 0,
          independentDirectorCount: 0,
          supervisorySize: 0,
          averageAge: 0,
          averageSalary: ''
        }
        data.value = emptyData
      } else {
        error.value = response.message || '获取高层治理数据失败'
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取高层治理数据时发生未知错误'
    } finally {
      loading.value = false
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchData()
  }

  // 计算属性
  const hasData = computed(() => data.value !== null)
  const executivesCount = computed(() => data.value?.executives.length || 0)
  const boardMembersCount = computed(() => data.value?.boardMembers.length || 0)
  const supervisoryMembersCount = computed(() => data.value?.supervisoryMembers.length || 0)

  return {
    loading,
    error,
    data,
    refresh,
    hasData,
    executivesCount,
    boardMembersCount,
    supervisoryMembersCount
  }
}
