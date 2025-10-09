import { ref, computed, readonly } from 'vue'
import { parseIndustryPosition, parseIndustryPositionAsync } from '../parsers/industryPositionParser'
import type { IndustryPositionData } from '../types/industryPositionTypes'

/**
 * 行业地位数据管理组合式函数
 */
export function useIndustryPosition() {
  // 响应式数据
  const rawData = ref<string>('')
  const parsedData = ref<IndustryPositionData | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const hasData = computed(() => !!parsedData.value)
  const industryInfo = computed(() => parsedData.value?.industryInfo || null)
  const marketData = computed(() => parsedData.value?.marketData || null)
  const marketCapData = computed(() => parsedData.value?.marketCapData || null)
  const financialData = computed(() => parsedData.value?.financialData || null)
  const growthData = computed(() => parsedData.value?.growthData || null)
  const profitabilityData = computed(() => parsedData.value?.profitabilityData || null)

  /**
   * 解析行业地位数据
   * @param content 原始数据内容
   */
  const parseData = (content: string) => {
    try {
      loading.value = true
      error.value = null
      
      rawData.value = content
      parsedData.value = parseIndustryPosition(content)
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : '解析数据时发生未知错误'
      console.error('解析行业地位数据失败:', err)
    } finally {
      loading.value = false
    }
  }

  /**
   * 异步解析行业地位数据
   * @param content 原始数据内容
   */
  const parseDataAsync = async (content: string) => {
    try {
      loading.value = true
      error.value = null
      
      rawData.value = content
      parsedData.value = await parseIndustryPositionAsync(content)
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : '解析数据时发生未知错误'
      console.error('解析行业地位数据失败:', err)
    } finally {
      loading.value = false
    }
  }

  /**
   * 清空数据
   */
  const clearData = () => {
    rawData.value = ''
    parsedData.value = null
    error.value = null
    loading.value = false
  }

  /**
   * 获取指定公司的数据
   * @param code 股票代码
   */
  const getCompanyData = (code: string) => {
    if (!parsedData.value) return null

    const companyData = {
      market: parsedData.value.marketData.companies.find(c => c.code === code),
      marketCap: parsedData.value.marketCapData.companies.find(c => c.code === code),
      financial: parsedData.value.financialData.companies.find(c => c.code === code),
      growth: parsedData.value.growthData.companies.find(c => c.code === code),
      profitability: parsedData.value.profitabilityData.companies.find(c => c.code === code)
    }

    return Object.values(companyData).some(data => data) ? companyData : null
  }

  /**
   * 获取排名前N的公司
   * @param n 前N名
   * @param type 数据类型
   */
  const getTopCompanies = (n: number = 10, type: 'market' | 'marketCap' | 'financial' | 'growth' | 'profitability' = 'market') => {
    if (!parsedData.value) return []

    const dataMap = {
      market: parsedData.value.marketData.companies,
      marketCap: parsedData.value.marketCapData.companies,
      financial: parsedData.value.financialData.companies,
      growth: parsedData.value.growthData.companies,
      profitability: parsedData.value.profitabilityData.companies
    }

    return dataMap[type].slice(0, n)
  }

  /**
   * 搜索公司
   * @param keyword 关键词（代码或名称）
   */
  const searchCompany = (keyword: string) => {
    if (!parsedData.value || !keyword) return []

    const keywordLower = keyword.toLowerCase()
    const results: Array<{
      code: string
      name: string
      type: string
      rank?: number
    }> = []

    // 搜索各个数据表
    const searchInData = (companies: any[], type: string) => {
      companies.forEach(company => {
        if (company.code.includes(keyword) || 
            company.name.toLowerCase().includes(keywordLower)) {
          results.push({
            code: company.code,
            name: company.name,
            type,
            rank: company.rank
          })
        }
      })
    }

    searchInData(parsedData.value.marketData.companies, '行情数据')
    searchInData(parsedData.value.marketCapData.companies, '市值数据')
    searchInData(parsedData.value.financialData.companies, '财务数据')
    searchInData(parsedData.value.growthData.companies, '成长能力')
    searchInData(parsedData.value.profitabilityData.companies, '收益能力')

    // 去重
    const uniqueResults = results.filter((result, index, self) => 
      index === self.findIndex(r => r.code === result.code)
    )

    return uniqueResults
  }

  return {
    // 状态
    rawData: readonly(rawData),
    parsedData,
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
    parseData,
    parseDataAsync,
    clearData,
    getCompanyData,
    getTopCompanies,
    searchCompany
  }
}
