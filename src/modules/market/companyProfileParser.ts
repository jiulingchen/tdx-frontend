import { measurePerformance, performanceMonitor } from '@/utils/performanceUtils'
import { companyProfilePerformanceMonitor } from '@/modules/market/utils/companyProfilePerformance'

// 解析缓存
const parseCache = new Map<string, any>()
const CACHE_SIZE_LIMIT = 100

// 正则表达式缓存
const regexCache = new Map<string, RegExp>()

/**
 * 获取或创建正则表达式
 */
function getRegex(pattern: string): RegExp {
  if (!regexCache.has(pattern)) {
    regexCache.set(pattern, new RegExp(pattern))
  }
  return regexCache.get(pattern)!
}

/**
 * 清理缓存
 */
function cleanupCache() {
  if (parseCache.size > CACHE_SIZE_LIMIT) {
    const entries = Array.from(parseCache.entries())
    // 删除最旧的50%条目
    const toDelete = entries.slice(0, Math.floor(entries.length / 2))
    toDelete.forEach(([key]) => parseCache.delete(key))
  }
}

/**
 * 生成内容哈希
 */
function hashString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return hash.toString()
}

/**
 * 优化的字段提取函数
 */
function extractField(content: string, pattern: string, groupIndex = 1): string {
  const regex = getRegex(pattern)
  const match = content.match(regex)
  return match && match[groupIndex] ? match[groupIndex].trim().replace(/\s+/g, ' ') : ''
}

/**
 * 优化的公司概况内容解析器
 */
export const parseCompanyProfileContentOptimized = measurePerformance((content: string) => {
  if (!content) {
    return {
      basic: createEmptyBasic(),
      business: createEmptyBusiness(),
      ipo: createEmptyIpo(),
      related: []
    }
  }

  // 检查解析缓存
  const contentHash = hashString(content)
  if (parseCache.has(contentHash)) {
    performanceMonitor.recordCacheHit()
    companyProfilePerformanceMonitor.recordCacheHit()
    return parseCache.get(contentHash)!
  }
  performanceMonitor.recordCacheMiss()
  companyProfilePerformanceMonitor.recordCacheMiss()

  // 还原字面转义的换行/制表符
  const normalizedContent = content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t')

  // 并行解析各个部分
  const [basic, business, ipo, related] = [
    parseBasicOptimized(normalizedContent),
    parseBusinessOptimized(normalizedContent),
    parseIpoOptimized(normalizedContent),
    parseRelatedOptimized(normalizedContent)
  ]

  const result = { basic, business, ipo, related }

  // 缓存结果
  parseCache.set(contentHash, result)
  cleanupCache()

  return result
}, 'parseCompanyProfileContentOptimized')

/**
 * 优化的基本信息解析
 */
function parseBasicOptimized(content: string) {
  const basic = createEmptyBasic()
  
  // 批量提取字段
  const patterns = {
    companyName: /◇\s*\S+\s+([^\s]+)\s/,
    englishName: /英文名称\s*[|｜]\s*([^\r\n|｜]+)/,
    shortName: /证券简称\s*[|｜]\s*([^\r\n|｜]+)/,
    code: /证券代码\s*[|｜]\s*([^\r\n|｜]+)/,
    industry: /行业类别\s*[|｜]\s*([^\r\n|｜]+)/,
    listDate: /上市日期\s*[|｜]\s*([^\r\n|｜]+)/,
    foundDate: /成立日期\s*[|｜]\s*([^\r\n|｜]+)/,
    capital: /注册资本\s*[|｜]\s*([^\r\n|｜]+)/,
    legal: /法人代表\s*[|｜]\s*([^\r\n|｜]+)/,
    secretary: /公司董秘\s*[|｜]\s*([^\r\n|｜]+)/,
    phone: /联系电话\s*[|｜]\s*([^\r\n|｜]+)/,
    fax: /传真\s*[|｜]\s*([^\r\n|｜]+)/,
    website: /公司网址\s*[|｜]\s*([^\r\n|｜]+)/,
    email: /电子信箱\s*[|｜]\s*([^\r\n|｜]+)/,
    regAddress: /注册地址\s*[|｜]\s*([^\r\n|｜]+)/,
    officeAddress: /办公地址\s*[|｜]\s*([^\r\n|｜]+)/,
    auditFirm: /会计事务所\s*[|｜]\s*([^\r\n|｜]+)/
  }

  // 一次性匹配所有模式
  for (const [key, pattern] of Object.entries(patterns)) {
    const value = extractField(content, pattern.source)
    if (value) {
      (basic as any)[key] = value
    }
  }

  return basic
}

/**
 * 优化的经营信息解析
 */
function parseBusinessOptimized(content: string) {
  const business = createEmptyBusiness()
  
  // 提取经营信息部分
  const businessSection = extractSection(content, '^【3\\.经营与简介】', '(^【|\\Z)')
  const fullContent = businessSection || content

  const patterns = {
    scope: /经营范围\s*[|｜]\s*([^\r\n|｜]+)/,
    main: /主营业务\s*[|｜]\s*([^\r\n|｜]+)/,
    intro: /公司简介\s*[|｜]\s*([^\r\n|｜]+)/,
    history: /(?:历史沿革|公司沿革|发展历程)\s*[|｜]\s*([^\r\n|｜]+)/
  }

  for (const [key, pattern] of Object.entries(patterns)) {
    const value = extractField(fullContent, pattern.source)
    if (value) {
      (business as any)[key] = value
    }
  }

  return business
}

/**
 * 优化的IPO信息解析
 */
function parseIpoOptimized(content: string) {
  const ipo = createEmptyIpo()
  
  // 提取IPO部分
  const ipoSection = extractSection(content, '^【2\\.发行上市】', '^(【|$)')
  const fullContent = ipoSection || content

  const patterns = {
    listDate: /上市日期\s*[|｜]\s*([^\r\n|｜]+)/,
    onlineIssueDate: /发行日期\s*[|｜]\s*([^\r\n|｜]+)/,
    firstOpen: /首发开盘价\s*[|｜]\s*([^\r\n|｜]+)/,
    firstClose: /首发收盘价\s*[|｜]\s*([^\r\n|｜]+)/,
    issuePrice: /发行价格\s*[|｜]\s*([^\r\n|｜]+)/,
    faceValue: /面值\s*[|｜]\s*([^\r\n|｜]+)/,
    method: /发行方式\s*[|｜]\s*([^\r\n|｜]+)/,
    issueVolume: /发行数量\s*[|｜]\s*([^\r\n|｜]+)/,
    issueFee: /发行费用\s*[|｜]\s*([^\r\n|｜]+)/,
    netProceeds: /募集资金净额\s*[|｜]\s*([^\r\n|｜]+)/,
    totalMv: /发行总市值\s*[|｜]\s*([^\r\n|｜]+)/,
    oldShareholderVolume: /老股东配售数量\s*[|｜]\s*([^\r\n|｜]+)/,
    oldShareholderRatio: /老股东配售比例\s*[|｜]\s*([^\r\n|｜]+)/,
    secondaryMarketRate: /二级市场中签率\s*[|｜]\s*([^\r\n|｜]+)/,
    onlineOversubscription: /网上超额认购倍数\s*[|｜]\s*([^\r\n|｜]+)/,
    offlineOversubscription: /网下超额认购倍数\s*[|｜]\s*([^\r\n|｜]+)/,
    offlineValidVolume: /网下有效申购股数\s*[|｜]\s*([^\r\n|｜]+)/,
    paidUpShares: /网上发行股数\s*[|｜]\s*([^\r\n|｜]+)/,
    abandonedShares: /放弃认购股数\s*[|｜]\s*([^\r\n|｜]+)/,
    dilutedPe: /稀释市盈率\s*[|｜]\s*([^\r\n|｜]+)/,
    weightedPe: /加权市盈率\s*[|｜]\s*([^\r\n|｜]+)/,
    underwriter: /主承销商\s*[|｜]\s*([^\r\n|｜]+)/,
    sponsor: /上市保荐人\s*[|｜]\s*([^\r\n|｜]+)/
  }

  for (const [key, pattern] of Object.entries(patterns)) {
    const value = extractField(fullContent, pattern.source)
    if (value) {
      (ipo as any)[key] = value
    }
  }

  return ipo
}

/**
 * 优化的关联企业解析
 */
function parseRelatedOptimized(content: string) {
  const relatedSection = extractRelatedSection(content)
  const fullContent = relatedSection || content

  // 简化的关联企业解析逻辑
  const lines = fullContent.split(/\r\n|\n/)
  const companies: any[] = []

  for (const line of lines) {
    if (line.includes('关联') && line.includes('|')) {
      const parts = line.split('|')
      if (parts.length >= 3) {
        companies.push({
          date: parts[0]?.trim() || '',
          name: parts[1]?.trim() || '',
          relationship: parts[2]?.trim() || '',
          ownership: parts[3]?.trim() || '',
          investBegin: parts[4]?.trim() || '',
          investEnd: parts[5]?.trim() || '',
          business: parts[6]?.trim() || ''
        })
      }
    }
  }

  return companies
}

/**
 * 提取章节内容
 */
function extractSection(content: string, startPattern: string, endPattern: string): string {
  const startRegex = getRegex(startPattern)
  const endRegex = getRegex(endPattern)
  
  const startMatch = content.match(startRegex)
  if (!startMatch) return ''

  const startIndex = startMatch.index! + startMatch[0].length
  const remainingContent = content.substring(startIndex)
  
  const endMatch = remainingContent.match(endRegex)
  const endIndex = endMatch ? endMatch.index! : remainingContent.length
  
  return remainingContent.substring(0, endIndex).trim()
}

/**
 * 提取关联企业章节
 */
function extractRelatedSection(content: string): string {
  return extractSection(content, '^【4\\.关联企业】', '^(【|$)')
}

/**
 * 创建空的基本信息对象
 */
function createEmptyBasic() {
  return {
    companyName: '',
    englishName: '',
    shortName: '',
    formerName: '',
    relatedListing: '',
    code: '',
    industry: '',
    securityCategory: '',
    relatedIndices: '',
    listDate: '',
    foundDate: '',
    capital: '',
    legal: '',
    generalManager: '',
    secretary: '',
    securitiesRepresentative: '',
    phone: '',
    fax: '',
    website: '',
    email: '',
    regAddress: '',
    officeAddress: '',
    auditFirm: ''
  }
}

/**
 * 创建空的经营信息对象
 */
function createEmptyBusiness() {
  return {
    scope: '',
    main: '',
    intro: '',
    history: ''
  }
}

/**
 * 创建空的IPO信息对象
 */
function createEmptyIpo() {
  return {
    listDate: '',
    onlineIssueDate: '',
    firstOpen: '',
    firstClose: '',
    issuePrice: '',
    faceValue: '',
    method: '',
    issueVolume: '',
    issueVolumeUnit: '',
    issueVolumeAbs: '',
    totalMv: '',
    issueFee: '',
    netProceeds: '',
    oldShareholderVolume: '',
    oldShareholderRatio: '',
    secondaryMarketRate: '',
    onlineOversubscription: '',
    offlineOversubscription: '',
    offlineValidVolume: '',
    paidUpShares: '',
    abandonedShares: '',
    dilutedPe: '',
    weightedPe: '',
    underwriter: '',
    sponsor: ''
  }
}

/**
 * 清理所有缓存
 */
export function clearParseCache() {
  parseCache.clear()
  regexCache.clear()
}
