/**
 * 行业地位模块
 * 提供行业地位数据的获取、解析和展示功能
 */

import { ref, computed, readonly } from 'vue'
import { parseIndustryPosition } from './parsers/industryPositionParser'
import type { 
  IndustryPositionData,
  CompanyMarketData,
  CompanyMarketCapData,
  CompanyFinancialData,
  CompanyGrowthData,
  CompanyProfitabilityData
} from './types/industryPositionTypes'

// 全局状态
const industryPositionData = ref<IndustryPositionData | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

/**
 * 行业地位数据管理
 */
export const useIndustryPositionStore = () => {
  // 计算属性
  const hasData = computed(() => !!industryPositionData.value)
  const industryInfo = computed(() => industryPositionData.value?.industryInfo || null)
  const marketData = computed(() => industryPositionData.value?.marketData || null)
  const marketCapData = computed(() => industryPositionData.value?.marketCapData || null)
  const financialData = computed(() => industryPositionData.value?.financialData || null)
  const growthData = computed(() => industryPositionData.value?.growthData || null)
  const profitabilityData = computed(() => industryPositionData.value?.profitabilityData || null)

  /**
   * 设置行业地位数据
   * @param data 解析后的行业地位数据
   */
  const setData = (data: IndustryPositionData) => {
    industryPositionData.value = data
    error.value = null
  }

  /**
   * 解析并设置原始数据
   * @param content 原始数据内容
   */
  const parseAndSetData = (content: string) => {
    try {
      loading.value = true
      error.value = null
      
      const parsedData = parseIndustryPosition(content)
      industryPositionData.value = parsedData
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : '解析数据时发生未知错误'
    } finally {
      loading.value = false
    }
  }

  /**
   * 清空数据
   */
  const clearData = () => {
    industryPositionData.value = null
    error.value = null
    loading.value = false
  }

  /**
   * 获取指定公司的综合数据
   * @param code 股票代码
   */
  const getCompanySummary = (code: string) => {
    if (!industryPositionData.value) return null

    const company = {
      code,
      name: '',
      market: null as CompanyMarketData | null,
      marketCap: null as CompanyMarketCapData | null,
      financial: null as CompanyFinancialData | null,
      growth: null as CompanyGrowthData | null,
      profitability: null as CompanyProfitabilityData | null
    }

    // 从各个数据表中查找公司信息
    const marketCompany = industryPositionData.value.marketData.companies.find(c => c.code === code)
    if (marketCompany) {
      company.name = marketCompany.name
      company.market = marketCompany
    }

    const marketCapCompany = industryPositionData.value.marketCapData.companies.find(c => c.code === code)
    if (marketCapCompany) {
      company.marketCap = marketCapCompany
    }

    const financialCompany = industryPositionData.value.financialData.companies.find(c => c.code === code)
    if (financialCompany) {
      company.financial = financialCompany
    }

    const growthCompany = industryPositionData.value.growthData.companies.find(c => c.code === code)
    if (growthCompany) {
      company.growth = growthCompany
    }

    const profitabilityCompany = industryPositionData.value.profitabilityData.companies.find(c => c.code === code)
    if (profitabilityCompany) {
      company.profitability = profitabilityCompany
    }

    return company.name ? company : null
  }

  /**
   * 获取行业排名统计
   */
  const getIndustryRankingStats = () => {
    if (!industryPositionData.value) return null

    const stats = {
      totalCompanies: industryPositionData.value.industryInfo.totalCompanies,
      industry: industryPositionData.value.industryInfo.industry,
      topPerformers: {
        market: industryPositionData.value.marketData.companies.slice(0, 5),
        marketCap: industryPositionData.value.marketCapData.companies.slice(0, 5),
        financial: industryPositionData.value.financialData.companies.slice(0, 5),
        growth: industryPositionData.value.growthData.companies.slice(0, 5),
        profitability: industryPositionData.value.profitabilityData.companies.slice(0, 5)
      }
    }

    return stats
  }

  return {
    // 状态
    data: readonly(industryPositionData),
    loading: readonly(loading),
    error: readonly(error),
    
    // 计算属性
    hasData,
    industryInfo,
    marketData,
    marketCapData,
    financialData,
    growthData,
    profitabilityData,
    
    // 方法
    setData,
    parseAndSetData,
    clearData,
    getCompanySummary,
    getIndustryRankingStats
  }
}

// 导出类型和解析器
export * from './types/industryPositionTypes'
export { parseIndustryPosition } from './parsers/industryPositionParser'
