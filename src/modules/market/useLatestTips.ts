import { ref, computed } from 'vue'
import { marketApi } from './market'
import { useCompanyProfile } from '../../components/CompanyProfile'
import { smartParseLatestReminder } from './latestReminderParser'

export interface LatestTipsProps {
  symbol?: string
  market?: 'SH' | 'SZ'
}

export const useLatestTips = (props: LatestTipsProps) => {
  const { basicInfo, refresh: refreshCompanyProfile } = useCompanyProfile(props)

  const activeTab = ref('companyProfile')
  const activeCollapseItems = ref<number[]>([])
  const loading = ref(false)
  const tipsData = ref<any[]>([])

  // 最新提醒数据
  const latestReminderData = ref<any | null>(null)
  const latestReminderImportance = ref<string>('high')
  const latestReminderDate = ref<string>('')
  const latestReminderSource = ref<string>('')
  const latestReminderOriginal = ref<string>('')

  // 机构持股数据
  const institutionalHoldingsData = ref<any | null>(null)
  const institutionalHoldingsImportance = ref<string>('high')
  const institutionalHoldingsDate = ref<string>('')
  const institutionalHoldingsSource = ref<string>('')
  const institutionalHoldingsOriginal = ref<string>('')

  // 概念板块数据
  const conceptSectorsData = ref<any | null>(null)
  const conceptSectorsImportance = ref<string>('high')
  const conceptSectorsDate = ref<string>('')
  const conceptSectorsSource = ref<string>('')
  const conceptSectorsOriginal = ref<string>('')

  // 风险提示数据
  const riskWarningData = ref<any | null>(null)
  const riskWarningImportance = ref<string>('high')
  const riskWarningDate = ref<string>('')
  const riskWarningSource = ref<string>('')
  const riskWarningOriginal = ref<string>('')

  const fetchLatestTips = async () => {
    if (!props.symbol || !props.market) return
    
    loading.value = true
    try {
      const resp: any = await marketApi.getLatestTips(props.symbol, props.market)
      console.log('API Response:', resp)

      // 重置所有数据
      latestReminderData.value = null
      institutionalHoldingsData.value = null
      conceptSectorsData.value = null
      riskWarningData.value = null

      // 智能解析最新提醒数据
      const lr = resp?.latestReminder || resp?.latest_tip || resp?.latestReminder || null
      console.log('Latest Reminder raw data:', lr)
      if (lr) {
        const parsedData = smartParseLatestReminder(lr)
        console.log('Parsed Latest Reminder data:', parsedData)
        if (parsedData) {
          latestReminderData.value = parsedData
          latestReminderImportance.value = lr?.importance ?? 'high'
          latestReminderDate.value = lr?.date ?? ''
          latestReminderSource.value = lr?.source ?? ''
          latestReminderOriginal.value = lr?.originalContent ?? lr?.content ?? lr?.text ?? ''
        }
      }

      // 解析机构持股数据
      const ih = resp?.institutionalHoldings || resp?.institution_holdings || resp?.institutionalHoldings || null
      console.log('Institutional Holdings raw data:', ih)
      if (ih) {
        institutionalHoldingsData.value = ih?.data ?? ih
        institutionalHoldingsImportance.value = ih?.importance ?? 'high'
        institutionalHoldingsDate.value = ih?.date ?? ''
        institutionalHoldingsSource.value = ih?.source ?? ''
        institutionalHoldingsOriginal.value = ih?.originalContent ?? ih?.content ?? ih?.text ?? ''
      }

      // 解析概念板块数据
      const cs = resp?.conceptSectors || resp?.concepts || resp?.conceptSectors || null
      console.log('Concept Sectors raw data:', cs)
      if (cs) {
        conceptSectorsData.value = cs?.data ?? cs
        conceptSectorsImportance.value = cs?.importance ?? 'high'
        conceptSectorsDate.value = cs?.date ?? ''
        conceptSectorsSource.value = cs?.source ?? ''
        conceptSectorsOriginal.value = cs?.originalContent ?? cs?.content ?? cs?.text ?? ''
      }

      // 解析风险提示数据
      const rw = resp?.riskWarning || resp?.risk || resp?.riskWarning || null
      console.log('Risk Warning raw data:', rw)
      if (rw) {
        riskWarningData.value = rw?.data ?? rw
        riskWarningImportance.value = rw?.importance ?? 'high'
        riskWarningDate.value = rw?.date ?? ''
        riskWarningSource.value = rw?.source ?? ''
        riskWarningOriginal.value = rw?.originalContent ?? rw?.content ?? rw?.text ?? ''
      }

      // 处理其他提示数据
      const tipsCandidate = resp?.tips ?? resp?.latestTips ?? resp?.tips ?? []
      tipsData.value = Array.isArray(tipsCandidate) ? tipsCandidate : []

    } catch (error) {
      console.error('Failed to fetch latest tips:', error)
      tipsData.value = []
    } finally {
      loading.value = false
    }
  }

  // 刷新数据
  const refresh = async () => {
    await fetchLatestTips()
    await refreshCompanyProfile()
  }

  // 检查数据是否有效的辅助函数
  const hasValidLatestReminderData = (data: any): boolean => {
    if (!data) return false
    const isValid = !!(
      data.indicatorsTable ||
      (data.metricsSummary && data.metricsSummary.length > 0) ||
      (data.latestEvents && (
        (data.latestEvents.announcements && data.latestEvents.announcements.length > 0) ||
        (data.latestEvents.reports && data.latestEvents.reports.length > 0) ||
        (data.latestEvents.dividends && data.latestEvents.dividends.length > 0) ||
        (data.latestEvents.specials && data.latestEvents.specials.length > 0)
      )) ||
      (data.additionalTables && data.additionalTables.length > 0)
    )
    console.log('Latest Reminder data validation:', { data, isValid })
    return isValid
  }

  const hasValidInstitutionalHoldingsData = (data: any): boolean => {
    if (!data) return false
    return !!(
      (data.rows && data.rows.length > 0) ||
      (data.tableData && data.tableData.length > 0) ||
      (data.summary && data.summary.length > 0) ||
      (data.trends && data.trends.length > 0)
    )
  }

  const hasValidConceptSectorsData = (data: any): boolean => {
    if (!data) return false
    return !!(
      (data.rows && data.rows.length > 0) ||
      (data.tableData && data.tableData.length > 0) ||
      (data.summary && data.summary.length > 0) ||
      (data.hotConcepts && data.hotConcepts.length > 0) ||
      (data.trends && data.trends.length > 0)
    )
  }

  const hasValidRiskWarningData = (data: any): boolean => {
    if (!data) return false
    return !!(
      (data.rows && data.rows.length > 0) ||
      (data.tableData && data.tableData.length > 0) ||
      (data.warnings && data.warnings.length > 0) ||
      (data.risks && data.risks.length > 0)
    )
  }

  // 计算属性 - 使用更严格的检查
  const hasLatestReminder = computed(() => {
    const result = hasValidLatestReminderData(latestReminderData.value)
    console.log('hasLatestReminder computed:', result, latestReminderData.value)
    return result
  })
  const hasInstitutionalHoldings = computed(() => hasValidInstitutionalHoldingsData(institutionalHoldingsData.value))
  const hasConceptSectors = computed(() => hasValidConceptSectorsData(conceptSectorsData.value))
  const hasRiskWarning = computed(() => hasValidRiskWarningData(riskWarningData.value))

  // 自动获取数据 - 同时获取公司概况和最新提示数据
  if (props.symbol && props.market) {
    // 先获取公司概况数据
    refreshCompanyProfile()
    // 然后获取最新提示数据
    fetchLatestTips()
  }

  return {
    // 基础状态
    activeTab,
    activeCollapseItems,
    loading,
    tipsData,
    basicInfo,

    // 最新提醒数据
    latestReminderData,
    latestReminderImportance,
    latestReminderDate,
    latestReminderSource,
    latestReminderOriginal,
    hasLatestReminder,

    // 机构持股数据
    institutionalHoldingsData,
    institutionalHoldingsImportance,
    institutionalHoldingsDate,
    institutionalHoldingsSource,
    institutionalHoldingsOriginal,
    hasInstitutionalHoldings,

    // 概念板块数据
    conceptSectorsData,
    conceptSectorsImportance,
    conceptSectorsDate,
    conceptSectorsSource,
    conceptSectorsOriginal,
    hasConceptSectors,

    // 风险提示数据
    riskWarningData,
    riskWarningImportance,
    riskWarningDate,
    riskWarningSource,
    riskWarningOriginal,
    hasRiskWarning,

    // 方法
    fetchLatestTips,
    refresh
  }
}
