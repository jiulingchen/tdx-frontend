import type { 
  IndustryPositionData, 
  CompanyMarketData, 
  CompanyMarketCapData, 
  CompanyFinancialData,
  CompanyGrowthData,
  CompanyProfitabilityData,
  IndustryComparison,
  IndustryAverage,
  RelativeIndustryComparison
} from '../types/industryPositionTypes'
import { parseAsync } from '@/utils/asyncParser'

/**
 * 异步解析行业地位内容
 * @param content 原始内容字符串
 * @returns Promise<解析后的行业地位数据>
 */
export async function parseIndustryPositionAsync(content: string): Promise<IndustryPositionData> {
  return parseAsync(parseIndustryPosition, content)
}

/**
 * 解析行业地位内容
 * @param content 原始内容字符串
 * @returns 解析后的行业地位数据
 */
export function parseIndustryPosition(content: string): IndustryPositionData {
  const result: IndustryPositionData = {
    industryInfo: {
      industry: '',
      totalCompanies: 0
    },
    marketData: {
      date: '',
      companies: []
    },
    marketCapData: {
      date: '',
      companies: []
    },
    financialData: {
      date: '',
      companies: []
    },
    growthData: {
      date: '',
      companies: [],
      industryComparison: {} as IndustryComparison,
      industryAverage: {} as IndustryAverage,
      relativeComparison: {} as RelativeIndustryComparison
    },
    profitabilityData: {
      date: '',
      companies: [],
      industryComparison: {} as IndustryComparison,
      industryAverage: {} as IndustryAverage,
      relativeComparison: {} as RelativeIndustryComparison
    }
  }

  try {
    // 解析行业信息
    result.industryInfo = parseIndustryInfo(content)
    
    // 解析公司行情数据
    result.marketData = parseMarketData(content)
    
    // 解析公司市值数据
    result.marketCapData = parseMarketCapData(content)
    
    // 解析公司主要财务数据
    result.financialData = parseFinancialData(content)
    
    // 解析公司成长能力
    result.growthData = parseGrowthData(content)
    
    // 解析公司收益能力
    result.profitabilityData = parseProfitabilityData(content)

  } catch (error) {
    console.error('解析行业地位内容时出错:', error)
  }

  return result
}

/**
 * 解析行业信息
 */
function parseIndustryInfo(content: string): { industry: string; totalCompanies: number } {
  const industryMatch = content.match(/【所属行业】\s*\r?\n([^\r\n]+)/)
  if (industryMatch && industryMatch[1]) {
    const industryText = industryMatch[1].trim()
    const totalMatch = industryText.match(/共\((\d+)\)家/)
    const totalCompanies = totalMatch?.[1] ? parseInt(totalMatch[1]) : 0
    return {
      industry: industryText,
      totalCompanies
    }
  }
  return { industry: '', totalCompanies: 0 }
}

/**
 * 解析公司行情数据
 */
function parseMarketData(content: string): { date: string; companies: CompanyMarketData[] } {
  const sectionContent = extractSection(content, '【公司行情数据】', '【公司市值数据】')
  if (!sectionContent) {
    return { date: '', companies: [] }
  }

  // 提取截止日期
  const dateMatch = sectionContent.match(/截止日期：(\d{4}-\d{2}-\d{2})/)
  const date = dateMatch?.[1] || ''

  // 解析表格数据
  const companies: CompanyMarketData[] = []
  const lines = sectionContent.split(/\r?\n/)
  
  for (const line of lines) {
    // 更灵活的正则表达式，支持公司名称中的空格
    const match = line.match(/^(\d+)\s+(\d{6})\s+([^\d]+?)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)$/)
    if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8]) {
      companies.push({
        rank: parseInt(match[1]),
        code: match[2],
        name: match[3].trim(), // 去除前后空格
        change5d: parseFloat(match[4]),
        change20d: parseFloat(match[5]),
        change60d: parseFloat(match[6]),
        change120d: parseFloat(match[7]),
        peRatio: parseFloat(match[8])
      })
    }
  }

  return { date, companies }
}

/**
 * 解析公司市值数据
 */
function parseMarketCapData(content: string): { date: string; companies: CompanyMarketCapData[] } {
  const sectionContent = extractSection(content, '【公司市值数据】', '【公司主要财务数据】')
  if (!sectionContent) {
    return { date: '', companies: [] }
  }

  // 提取截止日期
  const dateMatch = sectionContent.match(/截止日期：(\d{4}-\d{2}-\d{2})/)
  const date = dateMatch?.[1] || ''

  // 解析表格数据
  const companies: CompanyMarketCapData[] = []
  const lines = sectionContent.split(/\r?\n/)
  
  for (const line of lines) {
    const match = line.match(/^(\d+)\s+(\d{6})\s+([^\s]+)\s+([\d.]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)$/)
    if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8]) {
      companies.push({
        rank: parseInt(match[1]),
        code: match[2],
        name: match[3],
        price: parseFloat(match[4]),
        circulatingShares: match[5],
        totalShares: match[6],
        circulatingMarketCap: match[7],
        totalMarketCap: match[8]
      })
    }
  }

  return { date, companies }
}

/**
 * 解析公司主要财务数据
 */
function parseFinancialData(content: string): { date: string; companies: CompanyFinancialData[] } {
  const sectionContent = extractSection(content, '【公司主要财务数据】', '【公司成长能力】')
  if (!sectionContent) {
    return { date: '', companies: [] }
  }

  // 提取截止日期
  const dateMatch = sectionContent.match(/截止日期：(\d{4}-\d{2}-\d{2})/)
  const date = dateMatch?.[1] || ''

  // 解析表格数据
  const companies: CompanyFinancialData[] = []
  const lines = sectionContent.split(/\r?\n/)
  
  for (const line of lines) {
    const match = line.match(/^(\d+)\s+(\d{6})\s+([^\s]+)\s+([-\d.]+)\s+([\d.]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)$/)
    if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8]) {
      companies.push({
        rank: parseInt(match[1]),
        code: match[2],
        name: match[3],
        earningsPerShare: parseFloat(match[4]),
        netAssetsPerShare: parseFloat(match[5]),
        revenue: match[6],
        operatingProfit: match[7],
        netProfit: match[8]
      })
    }
  }

  return { date, companies }
}

/**
 * 解析公司成长能力
 */
function parseGrowthData(content: string): { 
  date: string; 
  companies: CompanyGrowthData[]; 
  industryComparison: IndustryComparison;
  industryAverage: IndustryAverage;
  relativeComparison: RelativeIndustryComparison;
} {
  const sectionContent = extractSection(content, '【公司成长能力】', '【公司收益能力】')
  if (!sectionContent) {
    return { 
      date: '', 
      companies: [], 
      industryComparison: {} as IndustryComparison,
      industryAverage: {} as IndustryAverage,
      relativeComparison: {} as RelativeIndustryComparison
    }
  }

  // 提取截止日期
  const dateMatch = sectionContent.match(/截止日期：(\d{4}-\d{2}-\d{2})/)
  const date = dateMatch?.[1] || ''

  // 解析表格数据
  const companies: CompanyGrowthData[] = []
  const lines = sectionContent.split(/\r?\n/)
  
  for (const line of lines) {
    // 更灵活的正则表达式，支持成长能力数据的格式
    // 格式：代码 简称 总股本 实际流通A股 总资产 排名 营业收入 排名 净利润增长率 排名
    const match = line.match(/^(\d{6})\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+(\d+)\s+([^\s]+)\s+(\d+)\s+([-\d.]+)\s+(\d+)$/)
    if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8] && match[9] && match[10]) {
      companies.push({
        code: match[1],
        name: match[2].trim(),
        totalShares: match[3].trim(),
        circulatingShares: match[4].trim(),
        totalAssets: match[5].trim(),
        totalAssetsRank: parseInt(match[6]),
        revenue: match[7].trim(),
        revenueRank: parseInt(match[8]),
        profitGrowthRate: parseFloat(match[9]),
        profitGrowthRank: parseInt(match[10])
      })
    }
  }

  // 解析行业对比数据
  const industryComparison = parseIndustryComparison(sectionContent)
  const industryAverage = parseIndustryAverage(sectionContent)
  const relativeComparison = parseRelativeComparison(sectionContent, industryAverage)

  return { 
    date, 
    companies, 
    industryComparison, 
    industryAverage, 
    relativeComparison 
  }
}

/**
 * 解析公司收益能力
 */
function parseProfitabilityData(content: string): { 
  date: string; 
  companies: CompanyProfitabilityData[]; 
  industryComparison: IndustryComparison;
  industryAverage: IndustryAverage;
  relativeComparison: RelativeIndustryComparison;
} {
  const sectionContent = extractSection(content, '【公司收益能力】', '')
  if (!sectionContent) {
    return { 
      date: '', 
      companies: [], 
      industryComparison: {} as IndustryComparison,
      industryAverage: {} as IndustryAverage,
      relativeComparison: {} as RelativeIndustryComparison
    }
  }

  // 提取截止日期
  const dateMatch = sectionContent.match(/截止日期：(\d{4}-\d{2}-\d{2})/)
  const date = dateMatch?.[1] || ''

  // 解析表格数据
  const companies: CompanyProfitabilityData[] = []
  const lines = sectionContent.split(/\r?\n/)
  
  for (const line of lines) {
    const match = line.match(/^(\d{6})\s+([^\s]+)\s+([\d.]+)\s+(\d+)\s+([\d.]+)\s+(\d+)\s+([\d.]+)\s+(\d+)\s+([-\d.]+)\s+(\d+)$/)
    if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8] && match[9] && match[10]) {
      companies.push({
        code: match[1],
        name: match[2],
        grossMargin: parseFloat(match[3]),
        grossMarginRank: parseInt(match[4]),
        netMargin: parseFloat(match[5]),
        netMarginRank: parseInt(match[6]),
        roe: parseFloat(match[7]),
        roeRank: parseInt(match[8]),
        earningsPerShare: parseFloat(match[9]),
        earningsPerShareRank: parseInt(match[10])
      })
    }
  }

  // 解析行业对比数据
  const industryComparison = parseIndustryComparison(sectionContent)
  const industryAverage = parseIndustryAverage(sectionContent)
  const relativeComparison = parseRelativeComparison(sectionContent, industryAverage)

  return { 
    date, 
    companies, 
    industryComparison, 
    industryAverage, 
    relativeComparison 
  }
}

/**
 * 解析行业对比数据
 */
function parseIndustryComparison(content: string): IndustryComparison {
  const lines = content.split(/\r?\n/)
  for (const line of lines) {
    const match = line.match(/^([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+(\d+)\s+([^\s]+)\s+(\d+)\s+([-\d.]+)\s+(\d+)$/)
    if (match && !line.includes('行业平均') && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7] && match[8] && match[9]) {
      return {
        companyName: match[1],
        totalShares: match[2],
        circulatingShares: match[3],
        totalAssets: match[4],
        totalAssetsRank: parseInt(match[5]),
        revenue: match[6],
        revenueRank: parseInt(match[7]),
        profitGrowthRate: parseFloat(match[8]),
        profitGrowthRank: parseInt(match[9])
      }
    }
  }
  return {} as IndustryComparison
}

/**
 * 解析行业平均指标
 */
function parseIndustryAverage(content: string): IndustryAverage {
  const lines = content.split(/\r?\n/)
  for (const line of lines) {
    if (line.includes('行业平均')) {
      const match = line.match(/行业平均\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+([-\d.]+)/)
      if (match && match[1] && match[2] && match[3] && match[4] && match[5]) {
        return {
          totalShares: match[1],
          circulatingShares: match[2],
          totalAssets: match[3],
          revenue: match[4],
          profitGrowthRate: parseFloat(match[5])
        }
      }
    }
  }
  return {} as IndustryAverage
}

/**
 * 解析相对行业指标对比
 */
function parseRelativeComparison(content: string, industryAverage: IndustryAverage): RelativeIndustryComparison {
  const lines = content.split(/\r?\n/)
  for (const line of lines) {
    if (line.includes('该股相对平均值%')) {
      const match = line.match(/该股相对平均值%\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/)
      if (match && match[1] && match[2] && match[3] && match[4] && match[5]) {
        return {
          companyName: '',
          totalShares: '',
          circulatingShares: '',
          totalAssets: '',
          revenue: '',
          profitGrowthRate: 0,
          industryAverage,
          relativeToAverage: {
            totalSharesPercent: parseFloat(match[1]),
            circulatingSharesPercent: parseFloat(match[2]),
            totalAssetsPercent: parseFloat(match[3]),
            revenuePercent: parseFloat(match[4]),
            profitGrowthRatePercent: parseFloat(match[5])
          }
        }
      }
    }
  }
  return {} as RelativeIndustryComparison
}

/**
 * 提取指定部分的内容
 */
function extractSection(content: string, startMarker: string, endMarker: string): string {
  const startIndex = content.indexOf(startMarker)
  if (startIndex === -1) {
    return ''
  }

  const sectionStart = startIndex + startMarker.length
  let sectionEnd = content.length

  if (endMarker) {
    const endIndex = content.indexOf(endMarker, sectionStart)
    if (endIndex !== -1) {
      sectionEnd = endIndex
    }
  }

  return content.substring(sectionStart, sectionEnd).trim()
}
