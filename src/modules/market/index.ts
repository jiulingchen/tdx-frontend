import {extractRelatedSection, parseRelated} from './relatedCompanyParser'
import {parseBasic} from './basicInfoParser'
import {parseBusiness} from './businessInfoParser'
import {parseIpoIsolated} from './ipoInfoParser'
import type {ParsedProfile} from './companyProfile'

/**
 * 从文本内容中提取指定区间的部分
 * @param content - 原始文本内容
 * @param startPattern - 开始标记的正则模式
 * @param endPattern - 结束标记的正则模式
 * @returns 提取的内容，未找到时返回空字符串
 */
function extractSection(content: string, startPattern: string, endPattern: string): string {
  const re = new RegExp(`${startPattern}\\s*\n([\\s\\S]*?)(?=\\n${endPattern}|$)`, 'm')
  const match = content.match(re)
  return match?.[1]?.trim() || ''
}

export function parseCompanyProfileContent(content: string): ParsedProfile {
  const EMPTY_BASIC = {
    companyName: '',
    englishName: '',
    shortName: '',
    formerName: '',  // 添加曾用简称字段
    relatedListing: '',  // 添加关联上市字段
    code: '',
    industry: '',
    securityCategory: '',  // 添加证券类别字段
    relatedIndices: '',  // 添加相关指数字段
    listDate: '',
    foundDate: '',
    capital: '',
    legal: '',
    generalManager: '',  // 添加总经理字段
    secretary: '',
    securitiesRepresentative: '',  // 添加证券事务代表字段
    phone: '',
    fax: '',
    website: '',
    email: '',
    regAddress: '',
    officeAddress: '',
    auditFirm: ''
  }

  const EMPTY_BUSINESS = { scope: '', main: '', intro: '', history: '' }

  const EMPTY_IPO = {
    // 基本信息
    listDate: '',
    onlineIssueDate: '',

    // 价格信息
    firstOpen: '',
    firstClose: '',
    issuePrice: '',
    faceValue: '',

    // 发行信息
    method: '',
    issueVolume: '',
    issueVolumeUnit: '',
    issueVolumeAbs: '',

    // 资金信息
    totalMv: '',
    issueFee: '',
    netProceeds: '',

    // 股东信息
    oldShareholderVolume: '',
    oldShareholderRatio: '',

    // 中签率信息
    secondaryMarketRate: '',

    // 认购信息
    onlineOversubscription: '',
    offlineOversubscription: '',
    offlineValidVolume: '',
    paidUpShares: '',
    abandonedShares: '',

    // 市盈率信息
    dilutedPe: '',
    weightedPe: '',

    // 机构信息
    underwriter: '',
    sponsor: ''
  }

  const EMPTY_RELATED: any[] = []

  if (!content)
    return {
      basic: EMPTY_BASIC,
      business: EMPTY_BUSINESS,
      ipo: EMPTY_IPO,
      related: EMPTY_RELATED
    }
  // 还原字面转义的换行/制表符，避免无法按行/表格解析
  const normalizedContent = content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t')

  const sec1 = extractSection(normalizedContent, '^【1\\.基本资料】', '^(【|$)')
  const sec2 = extractSection(normalizedContent, '^【2\\.发行上市】', '^(【|$)')
  const sec4 = extractRelatedSection(normalizedContent)
  // 修复：使用更精确的结束模式，匹配下一个章节或文件结束
  const sec3 = extractSection(normalizedContent, '^【3\\.经营与简介】', '(^【|\\Z)')

  const basic = parseBasic(sec1)
  // 优先使用【3.经营与简介】片段；若为空，回退到【1.基本资料】或全文
  let business = parseBusiness(sec3)

  if (!(business.scope || business.main || business.intro || business.history)) {
    business = parseBusiness(sec1)
  }
  if (!(business.scope || business.main || business.intro || business.history)) {
    business = parseBusiness(normalizedContent)
  }
  // 仅"发行上市"使用独立方法解析（隔离归一化与兜底）
  const ipo = parseIpoIsolated(sec2, normalizedContent)

  // 先使用【4.关联企业】片段解析，若为空则用全文兜底
  let related = parseRelated(sec4)
  if (!related || related.length === 0) {
    related = parseRelated(normalizedContent)
  }

  return { basic, business, ipo, related }
}

// 市场模块入口文件
export * from './market'
export * from './barStore'
export * from './quoteStore'
export * from './stockListStore'
export * from './companyProfileStore'
export * from './timeSharingStore'
export * from './kline'
export * from './companyProfile'
export * from './basicInfoParser'
export * from './businessInfoParser'
export * from './ipoInfoParser'
export * from './relatedCompanyParser'

// 导出类型
export type { ParsedProfile } from './companyProfile'

// API服务
export * from './marketApiService'

// 分红扩股组件和解析器
export { default as DividendsSplits } from '../../components/Market/DividendsSplits/index.vue'
export * from './parsers/dividendsSplitsParser'

// Composables
export * from './composables/marketComposable'

// 股东研究
export * from './shareholders'
export * from './ShareholdersSection'
export * from './types/shareholdersTypes'

// 控股股东与实际控制人
export * from './controllingShareholders'
export * from './types/controllingShareholdersTypes'

// 股东增减持计划
export * from './shareholderPlans'
export * from './types/shareholderPlansTypes'

// 股东持股变动
export * from './shareholderChanges'
export * from './types/shareholderChangesTypes'

// 股东变化
export * from './shareholderVariations'
export * from './types/shareholderVariationsTypes'

// 行业地位
export * from './industryPosition'
export * from './types/industryPositionTypes'

// 经营分析
export * from './businessAnalysis'
export * from './types/businessAnalysisTypes'

// 主力追踪
export * from './types/mainFundsTrackingTypes'

// 机构持股明细
export * from './types/institutionalHoldingsTypes'
export * from './parsers/institutionalHoldingsParser'

// 高层治理
export * from './types/executiveGovernanceTypes'
export * from './parsers/executiveGovernanceParser'
export * from './ExecutiveGovernanceSection'
export * from './composables/useExecutiveGovernance'

// 高层治理组件
export { default as ExecutiveGovernance } from '../../components/Market/ExecutiveGovernance/index.vue'
export * from '../../components/Market/ExecutiveGovernance'
