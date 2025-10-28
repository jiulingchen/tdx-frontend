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
  const rawContent = ref('')
  const loadingProgress = ref(0)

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
      loadingProgress.value = 0.3
      const response = await MarketApiService.executiveGovernance.getExecutiveGovernance({
        symbol: props.symbol,
        market: props.market,
        limit: props.limit || 1
      })

      loadingProgress.value = 0.7
      if (response.success && response.data?.content) {
        rawContent.value = response.data.content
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
      loadingProgress.value = 1
    }
  }

  /**
   * 刷新数据
   */
  const refresh = async () => {
    await fetchData()
  }

  /**
   * 获取性能指标
   */
  const getPerformanceMetrics = () => {
    if (!data.value) {
      return {}
    }

    const metrics: Record<string, { average: number, count: number }> = {}
    
    // 高管平均年龄
    if (data.value.executives.length > 0) {
      const ages = data.value.executives
        .map(exec => parseInt(exec.age) || 0)
        .filter(age => age > 0)
      if (ages.length > 0) {
        metrics.executiveAge = {
          average: ages.reduce((sum, age) => sum + age, 0) / ages.length,
          count: ages.length
        }
      }
    }

    // 董事会规模
    metrics.boardSize = {
      average: data.value.boardSize,
      count: 1
    }

    // 监事会规模
    metrics.supervisorySize = {
      average: data.value.supervisorySize,
      count: 1
    }

    return metrics
  }

  /**
   * 清除缓存
   */
  const clearCache = () => {
    data.value = null
    rawContent.value = ''
    error.value = null
    loadingProgress.value = 0
  }

  /**
   * 取消请求
   */
  const cancelRequests = () => {
    // 这里可以实现请求取消逻辑
    // 目前只是重置状态
    loading.value = false
    loadingProgress.value = 0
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
    rawContent,
    loadingProgress,
    hasData,
    executivesCount,
    boardMembersCount,
    supervisoryMembersCount,
    refresh,
    getPerformanceMetrics,
    clearCache,
    cancelRequests
  }
}
