/**
 * 优化的股东研究数据解析器
 * 提供缓存、性能监控和并行处理能力
 */

import { measurePerformance } from '@/utils/performanceUtils'
import { performanceMonitor } from '@/utils/performanceMonitor'
import { companyProfilePerformanceMonitor } from '@/modules/market/utils/companyProfilePerformance'

// 解析缓存
const parseCache = new Map<string, any>()
const CACHE_SIZE_LIMIT = 50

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

// 导入原始类型定义
import type {
  ShareholdersData,
  ShareholderInfo,
  ControllingShareholdersData,
  ShareholderPlansData,
  ShareholderChangesData,
  ShareholderVariationsData
} from '@/modules/market'

/**
 * 优化的股东研究数据解析器
 */
export const parseShareholdersDataOptimized = measurePerformance((content: string): ShareholdersData | null => {
  if (!content) {
    return createEmptyShareholdersData()
  }

  // 检查解析缓存
  const contentHash = hashString(content)
  const cacheKey = `shareholders:${contentHash}`
  
  if (parseCache.has(cacheKey)) {
    performanceMonitor.recordCacheHit()
    companyProfilePerformanceMonitor.recordCacheHit()
    return parseCache.get(cacheKey)!
  }
  
  performanceMonitor.recordCacheMiss()
  companyProfilePerformanceMonitor.recordCacheMiss()

  try {
    // 清理内容，移除多余的空白字符
    const cleanContent = content.trim().replace(/\s+/g, ' ')
    
    // 查找股东信息表格
    const shareholders = parseShareholdersTableOptimized(cleanContent)
    
    if (shareholders.length === 0) {
      return createEmptyShareholdersData()
    }

    // 提取总股本和流通股本信息
    const { totalShares, circulatingShares } = extractShareInfoOptimized(cleanContent)
    
    // 提取更新日期
    const updateDate = extractUpdateDateOptimized(cleanContent)

    const result: ShareholdersData = {
      shareholders,
      totalShares,
      circulatingShares,
      updateDate
    }

    // 缓存结果
    parseCache.set(cacheKey, result)
    cleanupCache()

    return result
  } catch (error) {
    return createEmptyShareholdersData()
  }
}, 'parseShareholdersDataOptimized')

/**
 * 优化的控股股东数据解析器
 */
export const parseControllingShareholdersOptimized = measurePerformance((content: string): ControllingShareholdersData | null => {
  // 检查解析缓存
  const contentHash = hashString(content)
  const cacheKey = `controlling-shareholders:${contentHash}`
  
  if (parseCache.has(cacheKey)) {
    return parseCache.get(cacheKey)!
  }

  try {
    const result: ControllingShareholdersData = {
      controllingShareholder: {
        name: '--',
        shares: '--',
        ratio: '--',
        type: '--'
      },
      actualController: {
        name: '--',
        controlMethod: '--',
        controlRatio: '--',
        type: '--'
      },
      updateDate: '--'
    }

    // 简化的解析逻辑，避免复杂的正则表达式
    const lines = content.split('\n')
    
    for (const line of lines) {
      if (line.includes('控股股东') && line.includes('：')) {
        const match = line.match(/控股股东[：:]\s*([^，,；;\n]+)/)
        if (match && match[1]) {
          result.controllingShareholder.name = match[1].trim()
        }
      }
      
      if (line.includes('实际控制人') && line.includes('：')) {
        const match = line.match(/实际控制人[：:]\s*([^，,；;\n]+)/)
        if (match && match[1]) {
          result.actualController.name = match[1].trim()
        }
      }
    }

    parseCache.set(cacheKey, result)
    cleanupCache()
    
    return result
  } catch (error) {
    return null
  }
}, 'parseControllingShareholdersOptimized')

/**
 * 优化的股东增减持计划解析器
 */
export const parseShareholderPlansOptimized = measurePerformance((content: string): ShareholderPlansData | null => {
  // 检查解析缓存
  const contentHash = hashString(content)
  const cacheKey = `shareholder-plans:${contentHash}`
  
  if (parseCache.has(cacheKey)) {
    return parseCache.get(cacheKey)!
  }

  try {
    const result: ShareholderPlansData = {
      plans: [],
      totalPlans: 0,
      increasePlans: 0,
      decreasePlans: 0,
      completedPlans: 0,
      updateDate: '--'
    }

    // 简化的解析逻辑
    const lines = content.split('\n')
    let currentPlan: any = null
    
    for (const line of lines) {
      if (line.includes('增持计划') || line.includes('减持计划')) {
        if (currentPlan) {
          result.plans.push(currentPlan)
        }
        currentPlan = {
          type: line.includes('增持') ? '增持' : '减持',
          shareholderName: '--',
          planAmount: '--',
          planRatio: '--',
          planPeriod: '--',
          planPrice: '--',
          status: '未开始',
          announceDate: '--',
          description: '',
          execution: null
        }
      }
    }
    
    if (currentPlan) {
      result.plans.push(currentPlan)
    }

    result.totalPlans = result.plans.length
    result.increasePlans = result.plans.filter(p => p.type === '增持').length
    result.decreasePlans = result.plans.filter(p => p.type === '减持').length

    parseCache.set(cacheKey, result)
    cleanupCache()
    
    return result
  } catch (error) {
    return null
  }
}, 'parseShareholderPlansOptimized')

/**
 * 优化的股东持股变动解析器
 */
export const parseShareholderChangesOptimized = measurePerformance((content: string): ShareholderChangesData | null => {
  // 检查解析缓存
  const contentHash = hashString(content)
  const cacheKey = `shareholder-changes:${contentHash}`
  
  if (parseCache.has(cacheKey)) {
    return parseCache.get(cacheKey)!
  }

  try {
    const result: ShareholderChangesData = {
      changes: [],
      updateDate: '--',
      hasData: false
    }

    // 查找股东持股变动
    const lines = content.split('\n')
    
    for (const line of lines) {
      if (line.includes('股东') && line.includes('变动')) {
        const match = line.match(/([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/)
        if (match && match[1] && match[2] && match[3]) {
          result.changes.push({
            shareholderName: match[1].trim(),
            changeType: '变动',
            changeAmount: match[2].trim(),
            changeRatio: match[3].trim(),
            beforeRatio: '--',
            afterRatio: '--',
            changeDate: '--'
          })
        }
      }
    }

    result.hasData = result.changes.length > 0

    parseCache.set(cacheKey, result)
    cleanupCache()
    
    return result
  } catch (error) {
    return null
  }
}, 'parseShareholderChangesOptimized')

/**
 * 优化的股东变化解析器
 */
export const parseShareholderVariationsOptimized = measurePerformance((content: string): ShareholderVariationsData | null => {
  // 检查解析缓存
  const contentHash = hashString(content)
  const cacheKey = `shareholder-variations:${contentHash}`
  
  if (parseCache.has(cacheKey)) {
    return parseCache.get(cacheKey)!
  }

  try {
    const result: ShareholderVariationsData = {
      variations: [],
      updateDate: '--'
      // Removed hasData property since it doesn't exist in the interface
    }

    // 简化的解析逻辑
    const lines = content.split('\n')
    
    for (const line of lines) {
      if (line.includes('股东') && (line.includes('新增') || line.includes('退出'))) {
        const match = line.match(/([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/)
        if (match && match[1] && match[2] && match[3]) {
          result.variations.push({
            shareholderName: match[1].trim(),
            variationType: '--',
            variationAmount: match[2].trim(),
            variationRatio: match[3].trim(),
            variationDate: '--',
            variationReason: '--',
            shareholderType: '--'
          })
        }
      }
    }

    parseCache.set(cacheKey, result)
    cleanupCache()
    
    return result
  } catch (error) {
    return null
  }
}, 'parseShareholderVariationsOptimized')

/**
 * 优化的股东信息表格解析
 */
function parseShareholdersTableOptimized(content: string): ShareholderInfo[] {
  const shareholders: ShareholderInfo[] = []
  
  // 使用缓存的正则表达式
  const tablePatterns = [
    getRegex('股东名称[：:]\\s*([^，,；;]+)[，,；;]\\s*持股数量[：:]\\s*([^，,；;]+)[，,；;]\\s*持股比例[：:]\\s*([^，,；;]+)'),
    getRegex('股东名称[：:]\\s*([^\\n]+).*?持股数量[：:]\\s*([^\\n]+).*?持股比例[：:]\\s*([^\\n]+)'),
    getRegex('(\\d+\\.\\s*)?([^：:]+)[：:]\\s*持股数量[：:]\\s*([^，,；;\\n]+)[，,；;\\n]\\s*持股比例[：:]\\s*([^，,；;\\n]+)')
  ]

  for (const pattern of tablePatterns) {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const shareholder = parseShareholderInfoOptimized(match)
      if (shareholder) {
        shareholders.push(shareholder)
      }
    }
    
    if (shareholders.length > 0) {
      break // 找到数据就停止
    }
  }

  // 如果没有找到标准格式，尝试解析简单列表
  if (shareholders.length === 0) {
    const simpleList = parseSimpleShareholderListOptimized(content)
    shareholders.push(...simpleList)
  }

  return shareholders
}

/**
 * 优化的单个股东信息解析
 */
function parseShareholderInfoOptimized(match: RegExpExecArray): ShareholderInfo | null {
  try {
    const name = match[1]?.trim() || match[2]?.trim() || ''
    const shares = match[2]?.trim() || match[3]?.trim() || ''
    const ratio = match[3]?.trim() || match[4]?.trim() || ''

    if (!name || !shares || !ratio) {
      return null
    }

    // 解析持股类型
    const type = extractShareholderTypeOptimized(name)
    
    // 解析变动信息
    const { change, changeAmount, changeRatio } = extractChangeInfoOptimized(shares, ratio)

    return {
      name: cleanShareholderNameOptimized(name),
      shares: cleanNumberValueOptimized(shares),
      ratio: cleanNumberValueOptimized(ratio),
      type,
      change,
      changeAmount,
      changeRatio
    }
  } catch (error) {
    return null
  }
}

/**
 * 优化的简单股东列表解析
 */
function parseSimpleShareholderListOptimized(content: string): ShareholderInfo[] {
  const shareholders: ShareholderInfo[] = []
  
  // 查找包含股东信息的行
  const lines = content.split('\n')
  
  for (const line of lines) {
    // 匹配包含股东名称和持股信息的行
    const match = line.match(/([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/)
    if (match && match[1] && match[2] && match[3]) {
      const name = match[1].trim()
      const shares = match[2].trim()
      const ratio = match[3].trim()
      
      if (name && shares && ratio && 
          (shares.includes('股') || shares.includes('%') || /[\d,，.]+/.test(shares))) {
        
        const type = extractShareholderTypeOptimized(name)
        const { change, changeAmount, changeRatio } = extractChangeInfoOptimized(shares, ratio)
        
        shareholders.push({
          name: cleanShareholderNameOptimized(name),
          shares: cleanNumberValueOptimized(shares),
          ratio: cleanNumberValueOptimized(ratio),
          type,
          change,
          changeAmount,
          changeRatio
        })
      }
    }
  }
  
  return shareholders
}

/**
 * 优化的股东类型提取
 */
function extractShareholderTypeOptimized(name: string): string {
  if (name.includes('机构') || name.includes('基金') || name.includes('保险') || 
      name.includes('银行') || name.includes('信托') || name.includes('券商')) {
    return '机构股东'
  } else if (name.includes('个人') || name.includes('自然人')) {
    return '个人股东'
  } else if (name.includes('控股') || name.includes('集团') || name.includes('公司')) {
    return '法人股东'
  } else {
    return '其他'
  }
}

/**
 * 优化的变动信息提取
 */
function extractChangeInfoOptimized(shares: string, ratio: string): {
  change: string
  changeAmount: string
  changeRatio: string
} {
  // 查找变动标识
  const changePattern = getRegex('([+-]?[\\d,，.]+)')
  const changes = [...shares.matchAll(new RegExp(changePattern.source, 'g')), ...ratio.matchAll(new RegExp(changePattern.source, 'g'))]
  
  let change = '--'
  let changeAmount = '--'
  let changeRatio = '--'
  
  if (changes.length > 0 && changes[0] && changes[0][1]) {
    const firstChange = changes[0][1]
    if (firstChange && (firstChange.startsWith('+') || firstChange.startsWith('-'))) {
      change = firstChange.startsWith('+') ? '增持' : '减持'
      changeAmount = firstChange
      changeRatio = changes[1] && changes[1][1] ? changes[1][1] : '--'
    }
  }
  
  return { change, changeAmount, changeRatio }
}

/**
 * 优化的股东名称清理
 */
function cleanShareholderNameOptimized(name: string): string {
  return name
    .replace(/^\d+\.\s*/, '') // 移除序号
    .replace(/[（(].*?[）)]/g, '') // 移除括号内容
    .replace(/\s+/g, ' ') // 合并空格
    .trim()
}

/**
 * 优化的数值清理
 */
function cleanNumberValueOptimized(value: string): string {
  return value
    .replace(/[，,]/g, '') // 移除中文逗号
    .replace(/\s+/g, '') // 移除空格
    .trim()
}

/**
 * 优化的股本信息提取
 */
function extractShareInfoOptimized(content: string): {
  totalShares: string
  circulatingShares: string
} {
  let totalShares = '--'
  let circulatingShares = '--'
  
  // 查找总股本
  const totalMatch = content.match(/总股本[：:]\s*([^，,；;\n]+)/)
  if (totalMatch && totalMatch[1]) {
    totalShares = cleanNumberValueOptimized(totalMatch[1])
  }
  
  // 查找流通股本
  const circulatingMatch = content.match(/流通股本[：:]\s*([^，,；;\n]+)/)
  if (circulatingMatch && circulatingMatch[1]) {
    circulatingShares = cleanNumberValueOptimized(circulatingMatch[1])
  }
  
  return { totalShares, circulatingShares }
}

/**
 * 优化的更新日期提取
 */
function extractUpdateDateOptimized(content: string): string {
  // 查找日期格式
  const datePatterns = [
    getRegex('(\\d{4}[-年]\\d{1,2}[-月]\\d{1,2}[日]?)'),
    getRegex('(\\d{4}\\/\\d{1,2}\\/\\d{1,2})'),
    getRegex('(\\d{4}-\\d{1,2}-\\d{1,2})')
  ]
  
  for (const pattern of datePatterns) {
    const match = content.match(new RegExp(pattern.source))
    if (match && match[1]) {
      return match[1].replace(/[年月日]/g, '-').replace(/\/-/g, '-')
    }
  }
  
  return '--'
}

/**
 * 创建空的股东研究数据
 */
function createEmptyShareholdersData(): ShareholdersData {
  return {
    shareholders: [],
    totalShares: '--',
    circulatingShares: '--',
    updateDate: '--'
  }
}

/**
 * 清理所有缓存
 */
export function clearShareholderParseCache() {
  parseCache.clear()
  regexCache.clear()
}
