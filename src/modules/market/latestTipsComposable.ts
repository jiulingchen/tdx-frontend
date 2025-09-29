import { ref, watch, onMounted, computed } from 'vue'
import { useLatestTipsStore } from '@/modules/market/latestTipsStore'
import { useCompanyProfile } from '@/modules/market/companyProfile'
import { parseRiskWarning } from '@/modules/market/riskWarningParser'
import { fetchFinancialData, type ParsedFinancialContent } from "@/services/financialService"

export interface LatestTipsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
}

export function useLatestTips(props: LatestTipsProps) {
  // 使用公司信息组合函数
  const { basicInfo, refresh: refreshCompanyProfile } = useCompanyProfile(props)

  // 使用最新的独立store
  const latestTipsStore = useLatestTipsStore()

  // 状态管理
  const financialData = ref<ParsedFinancialContent | null>(null)
  const activeTab = ref('latestTips')
  const activeCollapseItems = ref<number[]>([])
  const loading = ref(false)
  const financialLoading = ref(false) // 财务数据专用loading状态

  // 从 store 中获取当前股票的最新提示数据
  const getCurrentTips = computed(() => {
    if (props.symbol) {
      const result = latestTipsStore.getLatestTips(props.symbol)
      return result
    }

    // 如果没有 symbol，尝试使用默认测试数据
    const defaultSymbol = '000001'
    const defaultData = latestTipsStore.getLatestTips(defaultSymbol)
    if (defaultData) {
      return defaultData
    }

    return null
  })

  // 最新提醒数据
  const latestReminderData = computed(() => {
    const tips = getCurrentTips.value
    return tips?.latestReminder?.data || null
  })

  const latestReminderImportance = computed(() => {
    const tips = getCurrentTips.value
    return tips?.latestReminder?.importance || 'medium'
  })

  const latestReminderDate = computed(() => {
    const tips = getCurrentTips.value
    return tips?.latestReminder?.date || ''
  })

  const latestReminderSource = computed(() => {
    const tips = getCurrentTips.value
    return tips?.latestReminder?.source || ''
  })

  const latestReminderOriginal = computed(() => {
    const tips = getCurrentTips.value
    return tips?.latestReminder?.originalContent || ''
  })

  // 机构持股变化数据
  const institutionalHoldingsData = computed(() => {
    const tips = getCurrentTips.value
    // 如果有解析后的数据则使用，否则尝试使用原始内容
    if (tips?.institutionalHoldings?.data) {
      return tips.institutionalHoldings.data
    }
    // 如果有原始内容，尝试解析
    if (tips?.institutionalHoldings?.originalContent) {
      return { rawContent: tips.institutionalHoldings.originalContent }
    }
    return null
  })

  const institutionalHoldingsImportance = computed(() => {
    const tips = getCurrentTips.value
    return tips?.institutionalHoldings?.importance || 'medium'
  })

  const institutionalHoldingsDate = computed(() => {
    const tips = getCurrentTips.value
    return tips?.institutionalHoldings?.date || ''
  })

  const institutionalHoldingsSource = computed(() => {
    const tips = getCurrentTips.value
    return tips?.institutionalHoldings?.source || ''
  })

  const institutionalHoldingsOriginal = computed(() => {
    const tips = getCurrentTips.value
    return tips?.institutionalHoldings?.originalContent || ''
  })

  // 概念板块数据
  const conceptSectorsData = computed(() => {
    const tips = getCurrentTips.value

    // 优先使用解析后的结构化数据
    if (tips?.conceptSectors?.data) {
      return tips.conceptSectors.data
    }

    // 其次尝试使用原始内容
    if (tips?.conceptSectors?.originalContent) {
      return {
        rawContent: tips.conceptSectors.originalContent
      }
    }

    // 最后尝试从最新提醒的原始内容中提取概念板块信息
    const latestReminderContent = getCurrentTips.value?.latestReminder?.originalContent || ''
    if (latestReminderContent) {
      // 使用更精确的正则表达式匹配概念板块部分
      const conceptSectionMatch = latestReminderContent.match(/3\.?概念板块[\s\S]*?(?:4\.?风险提示|$)/i)
      if (conceptSectionMatch) {
        const conceptSection = conceptSectionMatch[0].trim()
        return {
          rawContent: conceptSection
        }
      }
    }

    return null
  })

  const conceptSectorsImportance = computed(() => {
    const tips = getCurrentTips.value
    return tips?.conceptSectors?.importance || 'medium'
  })

  const conceptSectorsDate = computed(() => {
    const tips = getCurrentTips.value
    return tips?.conceptSectors?.date || ''
  })

  const conceptSectorsSource = computed(() => {
    const tips = getCurrentTips.value
    return tips?.conceptSectors?.source || ''
  })

  const conceptSectorsOriginal = computed(() => {
    const tips = getCurrentTips.value
    let originalContent = tips?.conceptSectors?.originalContent || ''

    // 如果没有 originalContent 但有 data.rawContent，使用 rawContent
    if (!originalContent && tips?.conceptSectors?.data?.rawContent) {
      originalContent = tips.conceptSectors.data.rawContent
    }

    // 如果仍然没有内容，尝试从最新提醒的原始内容中提取概念板块部分
    if (!originalContent) {
      const latestTipsOriginalContent = getCurrentTips.value?.latestReminder?.originalContent || ''
      if (latestTipsOriginalContent && latestTipsOriginalContent.includes('3.概念板块')) {
        // 提取概念板块部分，包括"3.概念板块"标题直到"4.风险提示"或文件结尾
        // 改进正则表达式，确保捕获完整的概念板块内容
        const conceptSectionMatch = latestTipsOriginalContent.match(/3\.概念板块\s*[\r\n]+([\s\S]*?)(?=\d+\.|\s*$)/i)
        if (conceptSectionMatch) {
          // 包含标题和内容
          originalContent = '3.概念板块\n' + conceptSectionMatch[1]
        } else {
          // 备用方案：直接匹配从"3.概念板块"到"4.风险提示"的内容
          const fallbackMatch = latestTipsOriginalContent.match(/3\.概念板块[\s\S]*?(?=4\.风险提示|$)/i)
          if (fallbackMatch) {
            originalContent = fallbackMatch[0]
          }
        }
      }
    }

    return originalContent
  })

  // 风险提示数据
  const riskWarningData = computed(() => {
    const tips = getCurrentTips.value
    // 如果有解析后的数据则使用，否则尝试使用原始内容
    if (tips?.riskWarning?.data && Object.keys(tips?.riskWarning?.data).length > 0) {
      return tips.riskWarning.data
    }
    // 如果有原始内容，尝试解析
    if (riskWarningOriginal.value) {
      const parsed = parseRiskWarning(riskWarningOriginal.value)
      return parsed
    }
    return null
  })

  const riskWarningImportance = computed(() => {
    const tips = getCurrentTips.value
    return tips?.riskWarning?.importance || 'medium'
  })

  const riskWarningDate = computed(() => {
    const tips = getCurrentTips.value
    return tips?.riskWarning?.date || ''
  })

  const riskWarningSource = computed(() => {
    const tips = getCurrentTips.value
    return tips?.riskWarning?.source || ''
  })

  const riskWarningOriginal = computed(() => {
    const tips = getCurrentTips.value
    let originalContent = tips?.riskWarning?.originalContent || ''

    // 如果没有 originalContent 但有 data.rawContent，使用 rawContent
    if (!originalContent && tips?.riskWarning?.data?.rawContent) {
      originalContent = tips.riskWarning.data.rawContent
    }

    // 如果仍然没有内容，尝试从最新提醒的原始内容中提取风险提示部分
    if (!originalContent) {
      const latestTipsOriginalContent = getCurrentTips.value?.latestReminder?.originalContent || ''
      if (latestTipsOriginalContent && latestTipsOriginalContent.includes('4.风险提示')) {
        // 提取风险提示部分，从"4.风险提示"开始直到特定分隔符
        const riskWarningSectionMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?(?=\s*─────────────────────────────────────────────────────────────|\s*免责条款|\s*$)/i)
        if (riskWarningSectionMatch) {
          originalContent = riskWarningSectionMatch[0]
        } else {
          // 备用方案：直接匹配从"4.风险提示"到文件结尾的内容
          const fallbackMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?$/i)
          if (fallbackMatch) {
            originalContent = fallbackMatch[0]
          }
        }
      }
    }

    return originalContent
  })

  // 其他提示数据（非结构化）
  const tipsData = computed(() => {
    const tips = getCurrentTips.value
    const rawTips = tips?.tips || tips?.latestTips || []
    return Array.isArray(rawTips) ? rawTips : []
  })

  // 计算属性：判断各模块是否有有效数据
  const hasLatestReminder = computed(() => {
    const data = latestReminderData.value
    return !!(data && (
      data.indicatorsTable ||
      data.metricsSummary ||
      data.latestEvents ||
      data.additionalTables
    ))
  })

  const hasInstitutionalHoldings = computed(() => {
    const data = institutionalHoldingsData.value
    return !!(data && (
      data.headers ||
      data.rows ||
      data.summary ||
      data.trends ||
      data.rawContent
    ))
  })

  const hasConceptSectors = computed(() => {
    const data = conceptSectorsData.value
    const original = conceptSectorsOriginal.value
    return !!(data && (
      data.headers ||
      data.rows ||
      data.summary ||
      data.hotConcepts ||
      data.trends ||
      data.rawContent
    )) || !!(original && original.trim())
  })

  const hasRiskWarning = computed(() => {
    const data = riskWarningData.value
    return !!(data && (
      data.content ||
      data.categories ||
      data.indicators ||
      data.summary ||
      data.reminders
    ))
  })

  const hasStructuredTips = computed(() => {
    return hasLatestReminder.value ||
           hasInstitutionalHoldings.value ||
           hasConceptSectors.value ||
           hasRiskWarning.value
  })

  // 获取最新提示数据
  const fetchLatestTips = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      loading.value = true
      await latestTipsStore.fetchLatestTips(props.symbol, props.market)
    } catch (error) {
      console.error('获取最新提示失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 刷新所有数据
  const refresh = () => {
    if (props.symbol && props.market) {
      fetchLatestTips()
      refreshCompanyProfile()
    }
  }

  // 处理标签页切换
  const handleTabChange = (tabName: string) => {
    if (tabName === 'latestTips' || tabName === 'institutionalHoldings') {
      fetchLatestTips()
    } else if (tabName === 'financialAnalysis' && props.symbol && !financialData.value) {
      fetchFinancialDataForSymbol()
    }
  }

  // 获取财务数据
  const fetchFinancialDataForSymbol = async () => {
    if (!props.symbol) {
      return
    }

    // 如果正在加载中，避免重复请求
    if (financialLoading.value) {
      return
    }

    try {
      financialLoading.value = true
      loading.value = true
      const result = await fetchFinancialData(props.symbol, props.market)
      financialData.value = result.content
    } catch (error) {
      // 如果是请求被取消，不显示错误信息，但重新发起请求
      if (error && typeof error === 'object' && 'name' in error && error.name === 'CanceledError') {
        // 延迟重新发起请求，避免立即重复
        setTimeout(() => {
          if (!financialLoading.value) {
            fetchFinancialDataForSymbol()
          }
        }, 100)
        return
      }
      console.error("获取财务数据失败:", error)
      financialData.value = null
    } finally {
      financialLoading.value = false
      loading.value = false
    }
  }
  // 监听股票代码和市场变化
  watch(() => [props.symbol, props.market], ([newSymbol, newMarket], [oldSymbol, oldMarket]) => {
    if (newSymbol !== oldSymbol || newMarket !== oldMarket) {
      if ((activeTab.value === 'latestTips' || activeTab.value === 'institutionalHoldings') && props.symbol && props.market) {
        fetchLatestTips()
      }
      if (props.symbol && props.market) {
        refreshCompanyProfile()
      }
    }
  })

  // 监听Tab切换
  watch(activeTab, (newTab) => {
    if (newTab === "financialAnalysis" && props.symbol && !financialData.value) {
      fetchFinancialDataForSymbol()
    }
  })


  // 组件挂载时获取数据
  onMounted(() => {
    if ((activeTab.value === 'latestTips' || activeTab.value === 'institutionalHoldings') && props.symbol && props.market) {
      fetchLatestTips()
    }

    if (props.symbol && props.market) {
      refreshCompanyProfile()
    }
  })

  return {
    // 状态
    financialData,
    activeTab,
    activeCollapseItems,
    loading,
    
    // 计算属性
    getCurrentTips,
    latestReminderData,
    latestReminderImportance,
    latestReminderDate,
    latestReminderSource,
    latestReminderOriginal,
    institutionalHoldingsData,
    institutionalHoldingsImportance,
    institutionalHoldingsDate,
    institutionalHoldingsSource,
    institutionalHoldingsOriginal,
    conceptSectorsData,
    conceptSectorsImportance,
    conceptSectorsDate,
    conceptSectorsSource,
    conceptSectorsOriginal,
    riskWarningData,
    riskWarningImportance,
    riskWarningDate,
    riskWarningSource,
    riskWarningOriginal,
    tipsData,
    hasLatestReminder,
    hasInstitutionalHoldings,
    hasConceptSectors,
    hasRiskWarning,
    hasStructuredTips,
    
    // 方法
    fetchLatestTips,
    refresh,
    handleTabChange,
    fetchFinancialDataForSymbol,
    
    // 公司信息
    basicInfo
  }
}
