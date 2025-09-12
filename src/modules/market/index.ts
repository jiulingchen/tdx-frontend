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
  let startMarker = "";
  let endMarker = "【";
  
  // 根据startPattern确定开始标记
  if (startPattern.includes("1\\.基本资料")) {
    startMarker = "【1.基本资料】";
  } else if (startPattern.includes("2\\.发行上市")) {
    startMarker = "【2.发行上市】";
  } else if (startPattern.includes("3\\.经营与简介")) {
    startMarker = "【3.经营与简介】";
  }
  
  const startIndex = content.indexOf(startMarker);
  if (startIndex === -1) return '';
  
  const contentAfterStart = content.substring(startIndex + startMarker.length);
  
  // 对于经营与简介部分，我们需要更准确地查找结束位置
  let endIndex = -1;
  if (startPattern.includes("3\\.经营与简介")) {
    // 查找下一个主要部分的开始标记
    const nextMarkers = ["【4.关联企业】", "【5.", "【6.", "【7.", "【8.", "【9."];
    for (const marker of nextMarkers) {
      const index = contentAfterStart.indexOf(marker);
      if (index !== -1) {
        if (endIndex === -1 || index < endIndex) {
          endIndex = index;
        }
      }
    }
  } else {
    // 查找下一个【标记的位置
    endIndex = contentAfterStart.indexOf(endMarker);
  }
  
  if (endIndex === -1) {
    // 如果没有找到下一个标记，返回从开始标记到内容末尾的所有内容
    // 但需要跳过第一行（标题行）
    const firstNewline = contentAfterStart.indexOf('\n');
    if (firstNewline !== -1) {
      return contentAfterStart.substring(firstNewline + 1).trim();
    }
    return contentAfterStart.trim();
  }
  
  const sectionContent = contentAfterStart.substring(0, endIndex);
  // 同样需要跳过第一行（标题行）
  const firstNewline = sectionContent.indexOf('\n');
  if (firstNewline !== -1) {
    return sectionContent.substring(firstNewline + 1).trim();
  }
  return sectionContent.trim();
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

  // 关联企业：先解析截取片段，若为空再用全文兜底
  let related = parseRelated(sec4)
  if (!related || related.length === 0) {
    related = parseRelated(normalizedContent)
  }

  const result = { basic, business, ipo, related }
  return result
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