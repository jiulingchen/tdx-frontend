// 公司信息解析器入口文件
export type { BasicInfo, BusinessInfo, IpoInfo, RelatedCompany, ParsedProfile } from './companyProfile'
export { parseBasic } from './basicInfoParser'
export { parseBusiness } from './businessInfoParser'
export { parseIpo, parseIpoIsolated } from './ipoInfoParser'
export { parseRelated, extractRelatedSection } from './relatedCompanyParser'

// 主解析函数
import type { ParsedProfile } from './companyProfile'
import { parseBasic } from './basicInfoParser'
import { parseBusiness } from './businessInfoParser'
import { parseIpoIsolated } from './ipoInfoParser'
import { parseRelated, extractRelatedSection } from './relatedCompanyParser'

// 提取部分
function extractSection(content: string, startPattern: string, endPattern: string): string {
  const re = new RegExp(`${startPattern}\\r?\\n([\\n\\r\\s\\S]*?)(?=${endPattern})`, 'm')
  const m = content.match(re)
  return m ? m[1].trim() : ''
}

export function parseCompanyProfileContent(content: string): ParsedProfile {
  const EMPTY_BASIC = {
    companyName: '',
    englishName: '',
    shortName: '',
    code: '',
    industry: '',
    listDate: '',
    foundDate: '',
    capital: '',
    legal: '',
    secretary: '',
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
    listDate: '',
    firstOpen: '',
    firstClose: '',
    issueVolume: '',
    issuePrice: '',
    faceValue: '',
    method: '',
    totalMv: '',
    underwriter: '',
    issueVolumeUnit: '',
    issueVolumeAbs: ''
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
  const sec3 = extractSection(normalizedContent, '^【3\\.经营与简介】', '^(【|$)')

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

  // 关联企业：先解析截取片段，若为空再用全文兜底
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

// Composables
export * from './composables/marketComposable'