/**
 * 行业分析数据解析器 - 性能优化版本
 */

// 解析缓存
const parseCache = new Map<string, string>()
const CACHE_MAX_SIZE = 100
const CACHE_TTL = 5 * 60 * 1000 // 5分钟

// 清理过期缓存
const cleanExpiredCache = () => {
  if (parseCache.size > CACHE_MAX_SIZE) {
    const entries = Array.from(parseCache.entries())
    const toDelete = entries.slice(0, Math.floor(CACHE_MAX_SIZE / 2))
    toDelete.forEach(([key]) => parseCache.delete(key))
  }
}

// 生成内容哈希
const generateContentHash = (content: string): string => {
  return `${content.length}-${content.slice(0, 100)}`
}

/**
 * 解析所属行业数据 - 优化版本
 */
export function parseBelongingIndustry(content: string): string {
  if (!content) return ''
  
  const contentHash = generateContentHash(content)
  
  // 检查缓存
  if (parseCache.has(contentHash)) {
    return parseCache.get(contentHash)!
  }
  
  const sectionStart = content.indexOf('【2.所属行业】')
  if (sectionStart === -1) {
    const result = ''
    parseCache.set(contentHash, result)
    cleanExpiredCache()
    return result
  }
  
  const sectionEnd = content.indexOf('【3.行业动态】')
  const sectionContent = sectionEnd === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, sectionEnd)
  
  // 查找具体内容行
  const lines = sectionContent.split(/\r?\n/)
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.trim()
    
    // 跳过空行和标题行
    if (!line || line.includes('【') || line.includes('】')) {
      continue
    }
    
    // 返回找到的内容（包括"暂无数据"）
    const result = line
    parseCache.set(contentHash, result)
    cleanExpiredCache()
    return result
  }
  
  const result = '暂无所属行业数据'
  parseCache.set(contentHash, result)
  cleanExpiredCache()
  return result
}

/**
 * 解析行业动态数据 - 优化版本
 */
export function parseIndustryTrends(content: string): string {
  if (!content) return ''
  
  const contentHash = generateContentHash(content)
  
  // 检查缓存
  if (parseCache.has(contentHash)) {
    return parseCache.get(contentHash)!
  }
  
  // 查找【3.行业动态】标记，支持带★符号的格式
  const sectionStart = content.indexOf('【3.行业动态】')
  if (sectionStart === -1) {
    const result = ''
    parseCache.set(contentHash, result)
    cleanExpiredCache()
    return result
  }
  
  // 查找下一个【】标记来确定行业动态内容的结束位置
  const nextSectionStart = content.indexOf('【', sectionStart + 1)
  
  // 截取行业动态部分的内容
  const sectionContent = nextSectionStart === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, nextSectionStart)
  
  const lines = sectionContent.split(/\r?\n/)
  
  // 查找行业动态内容，跳过标题行
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.trim()
    
    // 跳过空行
    if (!line) continue
    
    // 如果遇到下一个【】标记，说明行业动态内容结束
    if (line.includes('【') && line.includes('】')) break
    
    // 如果这一行是"暂无数据"，直接返回
    if (line === '暂无数据') {
      const result = '暂无数据'
      parseCache.set(contentHash, result)
      cleanExpiredCache()
      return result
    }
    
    // 如果这一行有实际内容，返回它
    if (line) {
      const result = line
      parseCache.set(contentHash, result)
      cleanExpiredCache()
      return result
    }
  }
  
  const result = '暂无行业动态数据'
  parseCache.set(contentHash, result)
  cleanExpiredCache()
  return result
}

/**
 * 解析行业地位数据（从行业分析数据中提取）- 优化版本
 */
export function parseIndustryPositionFromAnalysis(content: string): string {
  if (!content) return ''
  
  const contentHash = generateContentHash(content)
  
  // 检查缓存
  if (parseCache.has(contentHash)) {
    return parseCache.get(contentHash)!
  }
  
  const sectionStart = content.indexOf('【1.行业地位】')
  if (sectionStart === -1) {
    const result = ''
    parseCache.set(contentHash, result)
    cleanExpiredCache()
    return result
  }
  
  const sectionEnd = content.indexOf('【2.所属行业】')
  const sectionContent = sectionEnd === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, sectionEnd)
  
  // 查找具体内容行
  const lines = sectionContent.split(/\r?\n/)
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]?.trim()
    
    // 跳过空行和标题行
    if (!line || line.includes('【') || line.includes('】')) {
      continue
    }
    
    // 返回找到的内容
    const result = line
    parseCache.set(contentHash, result)
    cleanExpiredCache()
    return result
  }
  
  const result = '暂无行业地位数据'
  parseCache.set(contentHash, result)
  cleanExpiredCache()
  return result
}

/**
 * 并行解析所有行业分析数据
 */
export async function parseIndustryAnalysisDataParallel(content: string) {
  if (!content) {
    return {
      belongingIndustry: '',
      industryTrends: '',
      industryPosition: ''
    }
  }
  
  // 并行解析所有数据
  const [belongingIndustry, industryTrends, industryPosition] = await Promise.all([
    Promise.resolve(parseBelongingIndustry(content)),
    Promise.resolve(parseIndustryTrends(content)),
    Promise.resolve(parseIndustryPositionFromAnalysis(content))
  ])
  
  return {
    belongingIndustry,
    industryTrends,
    industryPosition
  }
}

/**
 * 清理解析缓存
 */
export function clearParseCache(): void {
  parseCache.clear()
}

/**
 * 获取缓存统计信息
 */
export function getParseCacheStats() {
  return {
    size: parseCache.size,
    maxSize: CACHE_MAX_SIZE,
    ttl: CACHE_TTL
  }
}
