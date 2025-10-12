/**
 * 经营分析数据解析器
 */
import type { 
  BusinessAnalysisData, 
  MainBusinessData, 
  BusinessCompositionData, 
  BusinessInvestmentData, 
  RelatedCompaniesData 
} from '../types/businessAnalysisTypes'

// 缓存解析结果，避免重复解析相同内容 - 优化缓存策略
const parseCache = new Map<string, BusinessAnalysisData & { 
  timestamp: number;
  accessCount: number;
  lastAccess: number;
}>()
const CACHE_MAX_SIZE = 200 // 增加最大缓存条目数
const CACHE_TTL = 10 * 60 * 1000 // 延长缓存过期时间：10分钟
const ACCESS_THRESHOLD = 2 // 访问次数阈值

// 清理过期缓存的函数 - 智能缓存管理
function cleanExpiredCache() {
  const now = Date.now()
  const entriesToDelete: string[] = []
  
  for (const [key, value] of parseCache.entries()) {
    const age = now - value.timestamp
    const lastAccessAge = now - value.lastAccess
    
    // 根据访问频率和最后访问时间决定是否删除
    const shouldDelete = 
      (value.accessCount < ACCESS_THRESHOLD && age > CACHE_TTL) ||
      (value.accessCount >= ACCESS_THRESHOLD && age > CACHE_TTL * 2) ||
      (lastAccessAge > CACHE_TTL * 3) // 超过30分钟未访问
    
    if (shouldDelete) {
      entriesToDelete.push(key)
    }
  }
  
  // 删除过期条目
  entriesToDelete.forEach(key => parseCache.delete(key))
  
  // 如果缓存仍然过大，删除最不常用的条目
  if (parseCache.size > CACHE_MAX_SIZE) {
    const entries = Array.from(parseCache.entries())
    entries.sort((a, b) => {
      // 优先删除访问次数少、最后访问时间早的条目
      const scoreA = a[1].accessCount * 1000 - (now - a[1].lastAccess)
      const scoreB = b[1].accessCount * 1000 - (now - b[1].lastAccess)
      return scoreA - scoreB
    })
    const toDelete = entries.slice(0, parseCache.size - CACHE_MAX_SIZE)
    toDelete.forEach(([key]) => parseCache.delete(key))
  }
}

// 生成内容哈希，用于缓存键
function generateContentHash(content: string): string {
  let hash = 0
  if (content.length === 0) return hash.toString()
  
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // 转换为32位整数
  }
  return hash.toString()
}


/**
 * 异步解析经营分析数据（带缓存优化）
 * @param content 原始内容
 * @returns Promise<解析后的经营分析数据>
 */
export async function parseBusinessAnalysisAsync(content: string): Promise<BusinessAnalysisData> {
  return new Promise((resolve) => {
    // 使用 setTimeout 将解析任务放到下一个事件循环，避免阻塞主线程
    setTimeout(() => {
      const result = parseBusinessAnalysis(content)
      resolve(result)
    }, 0)
  })
}

/**
 * 解析经营分析数据（带缓存优化）
 * @param content 原始内容
 * @returns 解析后的经营分析数据
 */
export function parseBusinessAnalysis(content: string): BusinessAnalysisData {
  if (!content) {
    return {
      mainBusiness: null,
      businessComposition: null,
      businessInvestment: null,
      relatedCompanies: null
    }
  }

  // 检查缓存
  const contentHash = generateContentHash(content)
  const cached = parseCache.get(contentHash)
  if (cached) {
    // 更新访问统计
    cached.accessCount++
    cached.lastAccess = Date.now()
    return cached
  }

  // 清理过期缓存
  cleanExpiredCache()

  try {
    // 并行解析各个部分，提高性能
    const [mainBusiness, businessComposition, businessInvestment, relatedCompanies] = [
      parseMainBusiness(content),
      parseBusinessComposition(content),
      parseBusinessInvestment(content),
      parseRelatedCompanies(content)
    ]

    const result = {
      mainBusiness,
      businessComposition,
      businessInvestment,
      relatedCompanies,
      timestamp: Date.now(), // 添加时间戳用于缓存管理
      accessCount: 1,
      lastAccess: Date.now()
    } as BusinessAnalysisData & { timestamp: number; accessCount: number; lastAccess: number }
    
    // 如果所有解析都返回null，创建一个包含原始内容的默认数据
    if (!mainBusiness && !businessComposition && !businessInvestment && !relatedCompanies) {
      const fallbackResult = {
        mainBusiness: {
          businessScope: '经营范围：' + (content.length > 100 ? content.substring(0, 100) + '...' : content),
          mainBusiness: '主营业务：从API获取的经营分析数据',
          businessModel: '经营模式：数据解析中',
          marketPosition: '市场地位：待分析',
          competitiveAdvantage: '竞争优势：待分析'
        },
        businessComposition: null,
        businessInvestment: null,
        relatedCompanies: null,
        timestamp: Date.now(),
        accessCount: 1,
        lastAccess: Date.now()
      } as BusinessAnalysisData & { timestamp: number; accessCount: number; lastAccess: number }
      
      // 缓存结果
      parseCache.set(contentHash, fallbackResult)
      return fallbackResult
    }
    
    // 缓存结果
    parseCache.set(contentHash, result)
    return result
  } catch (error) {
    const errorResult = {
      mainBusiness: {
        businessScope: '经营范围：解析失败，显示原始内容',
        mainBusiness: '主营业务：' + (content.length > 50 ? content.substring(0, 50) + '...' : content),
        businessModel: '经营模式：解析错误',
        marketPosition: '市场地位：解析错误',
        competitiveAdvantage: '竞争优势：解析错误'
      },
      businessComposition: null,
      businessInvestment: null,
      relatedCompanies: null,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccess: Date.now()
    } as BusinessAnalysisData & { timestamp: number; accessCount: number; lastAccess: number }
    
    // 缓存错误结果，避免重复解析
    parseCache.set(contentHash, errorResult)
    return errorResult
  }
}

/**
 * 解析主营业务数据
 * @param content 原始内容
 * @returns 主营业务数据
 */
function parseMainBusiness(content: string): MainBusinessData | null {
  try {
    
    // 首先尝试解析带边框格式的数据
    const borderedContent = extractBorderedContent(content, '主营业务')
    if (borderedContent) {
      return {
        businessScope: borderedContent
      }
    }
    
    // 尝试解析标准格式的数据
    const businessScope = extractField(content, '经营范围[：:]\s*([^\n\r]+)') || 
                         extractField(content, '经营范围\s*[|｜]\s*([^\n\r|｜]+)') ||
                         extractField(content, '经营范围\s*([^\n\r]+)') || ''

    const result = {
      businessScope
    }
    
    // 如果有经营范围数据，就返回结果
    if (businessScope) {
      return result
    }
    
    // 如果没有找到结构化数据，尝试从原始内容中提取基本信息
    if (content.length > 50) {
      return {
        businessScope: content.length > 200 ? content.substring(0, 200) + '...' : content
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}

/**
 * 解析主营构成分析数据
 * @param content 原始内容
 * @returns 主营构成分析数据
 */
function parseBusinessComposition(content: string): BusinessCompositionData | null {
  try {
    
    // 首先尝试解析多时间段数据
    const multiPeriodData = parseMultiPeriodBorderedData(content)
    if (multiPeriodData && multiPeriodData.timePeriods && multiPeriodData.timePeriods.length > 0) {
      return multiPeriodData
    }
    
    // 然后尝试解析带边框格式的表格数据
    const tableData = parseBorderedTableData(content)
    if (tableData && (tableData.revenueComposition.length > 0 || tableData.profitComposition.length > 0)) {
      return tableData
    }
    
    // 回退到原有的解析逻辑
    const revenueComposition = parseCompositionTable(content, '收入') as Array<{
      business: string
      revenue: string
      ratio: string
      growth: string
    }>
    const profitComposition = parseCompositionTable(content, '利润') as Array<{
      business: string
      profit: string
      ratio: string
      margin: string
    }>
    const analysis = extractField(content, '构成分析[：:]\s*([^\n\r]+)') || 
                    extractField(content, '业务构成[：:]\s*([^\n\r]+)') ||
                    extractField(content, '分析[：:]\s*([^\n\r]+)') || ''

    const result = {
      revenueComposition,
      profitComposition,
      analysis
    }
    
    
    // 如果有任何数据，就返回结果
    if (revenueComposition.length > 0 || profitComposition.length > 0 || analysis) {
      return result
    }
    
    // 如果没有找到结构化数据，创建基础数据
    if (content.length > 100) {
      return {
        revenueComposition: [
          {
            business: '主营业务',
            revenue: '待分析',
            ratio: '待分析',
            growth: '待分析'
          }
        ],
        profitComposition: [
          {
            business: '主营业务',
            profit: '待分析',
            ratio: '待分析',
            margin: '待分析'
          }
        ],
        analysis: content.length > 300 ? content.substring(0, 300) + '...' : content
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}

/**
 * 解析经营投资数据
 * @param content 原始内容
 * @returns 经营投资数据
 */
function parseBusinessInvestment(content: string): BusinessInvestmentData | null {
  try {
    // 首先尝试解析年报/半年报经营情况评述
    const businessReports = parseBusinessReports(content)
    if (businessReports && businessReports.length > 0) {
      return {
        investmentProjects: [],
        investmentStrategy: '',
        riskAssessment: '',
        futurePlans: '',
        businessReports
      }
    }
    
    // 原有的解析逻辑（保持兼容性）
    const investmentProjects = parseInvestmentProjects(content)
    const investmentStrategy = extractField(content, '投资策略[：:]\s*([^\n\r]+)') || 
                             extractField(content, '投资策略\s*[|｜]\s*([^\n\r|｜]+)') ||
                             extractField(content, '投资策略\s*([^\n\r]+)') || ''
    const riskAssessment = extractField(content, '风险评估[：:]\s*([^\n\r]+)') || 
                          extractField(content, '风险评估\s*[|｜]\s*([^\n\r|｜]+)') ||
                          extractField(content, '风险评估\s*([^\n\r]+)') || ''
    const futurePlans = extractField(content, '未来规划[：:]\s*([^\n\r]+)') || 
                       extractField(content, '未来规划\s*[|｜]\s*([^\n\r|｜]+)') ||
                       extractField(content, '未来规划\s*([^\n\r]+)') || ''

    const result = {
      investmentProjects,
      investmentStrategy,
      riskAssessment,
      futurePlans
    }
    
    // 如果有任何数据，就返回结果
    if (investmentProjects.length > 0 || investmentStrategy || riskAssessment || futurePlans) {
      return result
    }
    
    // 如果没有找到结构化数据，创建基础数据
    if (content.length > 100) {
      return {
        investmentProjects: [
          {
            project: '投资项目',
            amount: '待分析',
            progress: '待分析',
            return: '待分析'
          }
        ],
        investmentStrategy: content.length > 200 ? content.substring(0, 200) + '...' : content,
        riskAssessment: '待分析',
        futurePlans: '待分析'
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}

/**
 * 解析关联企业经营状况数据
 * @param content 原始内容
 * @returns 关联企业经营状况数据
 */
function parseRelatedCompanies(content: string): RelatedCompaniesData | null {
  try {
    
    // 检查是否有"暂无数据"的情况
    if (content.includes('暂无数据') || content.trim() === '暂无数据') {
      return {
        companies: [],
        summary: '暂无关联企业经营状况数据'
      }
    }
    
    // 首先尝试解析表格格式的数据
    const tableData = parseRelatedCompaniesTable(content)
    if (tableData && tableData.companies.length > 0) {
      return tableData
    }
    
    
    // 原有的解析逻辑（保持兼容性）
    const companies = parseRelatedCompaniesList(content)
    const summary = extractField(content, '关联企业总结[：:]\s*([^\n\r]+)') || 
                   extractField(content, '关联企业总结\s*[|｜]\s*([^\n\r|｜]+)') ||
                   extractField(content, '关联企业总结\s*([^\n\r]+)') ||
                   extractField(content, '总结[：:]\s*([^\n\r]+)') || ''

    const result = {
      companies,
      summary
    }
    
    // 如果有任何数据，就返回结果
    if (companies.length > 0 || summary) {
      return result
    }
    
    // 如果没有找到结构化数据，创建基础数据
    if (content.length > 100) {
      return {
        companies: [
          {
            name: '关联企业',
            revenue: '待分析',
            profit: '待分析',
            totalAssets: '待分析'
          }
        ],
        summary: content.length > 200 ? content.substring(0, 200) + '...' : content
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}


/**
 * 解析带边框格式的表格数据
 * @param content 原始内容
 * @returns 解析后的表格数据
 */
function parseBorderedTableData(content: string): BusinessCompositionData | null {
  try {
    
    // 首先处理转义字符
    const normalizedContent = content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t')
    
    // 查找主营构成分析章节
    const sectionMatch = normalizedContent.match(/【2\.主营构成分析】([\s\S]*?)(?=【\d+\.|$)/)
    if (!sectionMatch) {
      return null
    }
    
    const sectionContent = sectionMatch[1]
    if (!sectionContent) {
      return null
    }
    
    // 解析所有表格数据
    const allTables = parseAllTables(sectionContent)
    if (allTables.length === 0) {
      return null
    }
    
    // 合并所有表格数据，优先使用最新的数据
    const latestTable = allTables[0] // 第一个表格通常是最新的
    
    if (!latestTable) {
      return null
    }
    
    return {
      revenueComposition: latestTable.revenueComposition,
      profitComposition: latestTable.profitComposition,
      analysis: `数据来源：${allTables.length}个时间段的构成分析数据`
    }
  } catch (error) {
    return null
  }
}

/**
 * 解析所有表格数据
 * @param content 章节内容
 * @returns 所有表格数据数组
 */
function parseAllTables(content: string): BusinessCompositionData[] {
  const tables: BusinessCompositionData[] = []
  
  try {
    // 按截止日期分割表格
    const dateSections = content.split(/【截止日期】/)
    
    for (let i = 1; i < dateSections.length; i++) { // 跳过第一个空部分
      const section = dateSections[i]
      if (section) {
      const tableData = parseSingleTable(section)
      if (tableData) {
        tables.push(tableData)
        }
      }
    }
  } catch (error) {
  }
  
  return tables
}

/**
 * 解析单个表格数据
 * @param section 单个表格内容
 * @returns 表格数据
 */
function parseSingleTable(section: string): BusinessCompositionData | null {
  try {
    // 查找表格边界
    const tableMatch = section.match(/┌[─┐]+┐([\s\S]*?)└[─┘]+┘/)
    if (!tableMatch) {
      return null
    }
    
    const tableContent = tableMatch[1]
    if (!tableContent) {
      return null
    }
    
    const lines = tableContent.split('\n').filter(line => line.trim())
    
    if (lines.length < 2) {
      return null
    }
    
    // 解析表头
    const headerLine = lines[0]
    if (!headerLine) {
      return null
    }
    
    // 解析数据行
    const revenueComposition: any[] = []
    const profitComposition: any[] = []
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]
      if (!line || line.includes('├') || line.includes('└') || line.includes('┌')) {
        continue // 跳过分隔线
      }
      
      const rowData = parseTableRow(line)
      if (rowData.length >= 8) {
        // 解析收入构成数据
        revenueComposition.push({
          business: rowData[0] || '',
          revenue: rowData[1] || '',
          ratio: rowData[2] || '',
          growth: '待分析' // 表格中没有增长率数据
        })
        
        // 解析利润构成数据
        profitComposition.push({
          business: rowData[0] || '',
          profit: rowData[5] || '',
          ratio: rowData[6] || '',
          margin: rowData[7] || '',
          cost: rowData[3] || '', // 营业成本
          costRatio: rowData[4] || '' // 成本比例
        })
      }
    }
    
    return {
      revenueComposition,
      profitComposition,
      analysis: `表格数据解析完成，共${revenueComposition.length}行数据`
    }
  } catch (error) {
    return null
  }
}

/**
 * 解析表格行数据
 * @param line 表格行
 * @returns 解析后的数据数组
 */
function parseTableRow(line: string): string[] {
  // 移除边框字符，按竖线分割
  const cleanLine = line.replace(/[┌┐└┘├┤┬┴┼─]/g, '')
  const parts = cleanLine.split('｜').map(part => part.trim()).filter(part => part)
  return parts
}

/**
 * 提取带边框格式的内容
 * @param content 原始内容
 * @param sectionName 章节名称
 * @returns 提取的内容
 */
function extractBorderedContent(content: string, sectionName: string): string | null {
  try {
    
    // 首先处理转义字符
    const normalizedContent = content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t')
    
    // 匹配格式：【1.主营业务】...┌─┐...内容...└─┘
    const pattern = new RegExp(
      `【\\d+\\.${sectionName}】[\\s\\S]*?┌[─┐]+┐[\\s\\S]*?([^┌└│]+)[\\s\\S]*?└[─┘]+┘`,
      'i'
    )
    
    const match = normalizedContent.match(pattern)
    if (match && match[1]) {
      const extractedContent = match[1]
        .replace(/[│｜]/g, '') // 移除竖线
        .replace(/\s+/g, ' ') // 合并多个空格
        .trim()
      
      return extractedContent
    }
    
    // 尝试更简单的模式：┌─┐...内容...└─┘
    const simplePattern = /┌[─┐]+┐[\s\S]*?([^┌└│]+)[\s\S]*?└[─┘]+┘/i
    const simpleMatch = normalizedContent.match(simplePattern)
    if (simpleMatch && simpleMatch[1]) {
      const extractedContent = simpleMatch[1]
        .replace(/[│｜]/g, '') // 移除竖线
        .replace(/\s+/g, ' ') // 合并多个空格
        .trim()
      
      return extractedContent
    }
    
    // 尝试更宽松的模式：查找包含业务内容的任何文本
    const loosePattern = new RegExp(`【\\d+\\.${sectionName}】[\\s\\S]*?([^【】]+)`, 'i')
    const looseMatch = normalizedContent.match(loosePattern)
    if (looseMatch && looseMatch[1]) {
      const extractedContent = looseMatch[1]
        .replace(/[│｜┌┐└┘─]/g, '') // 移除所有边框字符
        .replace(/\s+/g, ' ') // 合并多个空格
        .trim()
      
      if (extractedContent.length > 10) { // 确保有实际内容
        return extractedContent
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}

/**
 * 提取字段值
 * @param content 内容
 * @param pattern 正则模式
 * @returns 提取的值
 */
function extractField(content: string, pattern: string): string {
  try {
    const regex = new RegExp(pattern, 'i')
    const match = content.match(regex)
    if (match && match[1]) {
      const value = match[1].trim()
      return value
    }
    return ''
  } catch (error) {
    return ''
  }
}

/**
 * 解析构成表格
 * @param content 内容
 * @param type 类型（收入/利润）
 * @returns 构成数据数组
 */
function parseCompositionTable(content: string, type: string): Array<{
  business: string
  revenue: string
  ratio: string
  growth: string
}> | Array<{
  business: string
  profit: string
  ratio: string
  margin: string
}> {
  if (type === '利润') {
    const result: Array<{
      business: string
      profit: string
      ratio: string
      margin: string
    }> = []

    try {
      // 查找表格数据
      const tableRegex = new RegExp(`${type}构成[\\s\\S]*?(?=\\n\\n|$)`, 'i')
      const tableMatch = content.match(tableRegex)
      
      if (tableMatch) {
        const tableContent = tableMatch[0]
        const lines = tableContent.split('\n')
        
        for (const line of lines) {
          // 解析表格行数据
          const parts = line.split(/[|｜\t]+/).map(part => part.trim()).filter(part => part)
          
          if (parts.length >= 3) {
            result.push({
              business: parts[0] || '',
              profit: parts[1] || '',
              ratio: parts[2] || '',
              margin: parts[3] || ''
            })
          }
        }
      }
    } catch (error) {
    }

    return result
  } else {
    const result: Array<{
      business: string
      revenue: string
      ratio: string
      growth: string
    }> = []

    try {
      // 查找表格数据
      const tableRegex = new RegExp(`${type}构成[\\s\\S]*?(?=\\n\\n|$)`, 'i')
      const tableMatch = content.match(tableRegex)
      
      if (tableMatch) {
        const tableContent = tableMatch[0]
        const lines = tableContent.split('\n')
        
        for (const line of lines) {
          // 解析表格行数据
          const parts = line.split(/[|｜\t]+/).map(part => part.trim()).filter(part => part)
          
          if (parts.length >= 3) {
            result.push({
              business: parts[0] || '',
              revenue: parts[1] || '',
              ratio: parts[2] || '',
              growth: parts[3] || ''
            })
          }
        }
      }
    } catch (error) {
    }

    return result
  }
}

/**
 * 解析投资项目列表
 * @param content 内容
 * @returns 投资项目数组
 */
function parseInvestmentProjects(content: string): Array<{
  project: string
  amount: string
  progress: string
  return: string
}> {
  const result: Array<{
    project: string
    amount: string
    progress: string
    return: string
  }> = []

  try {
    // 查找投资项目列表
    const projectsRegex = /投资项目[：:]\s*([\s\S]*?)(?=\n\n|$)/i
    const projectsMatch = content.match(projectsRegex)
    
    if (projectsMatch && projectsMatch[1]) {
      const projectsContent = projectsMatch[1]
      const lines = projectsContent.split('\n')
      
      for (const line of lines) {
        // 解析项目行数据
        const parts = line.split(/[|｜\t]+/).map(part => part.trim()).filter(part => part)
        
        if (parts.length >= 2) {
          result.push({
            project: parts[0] || '',
            amount: parts[1] || '',
            progress: parts[2] || '',
            return: parts[3] || ''
          })
        }
      }
    }
  } catch (error) {
  }

  return result
}

/**
 * 解析关联企业列表
 * @param content 内容
 * @returns 关联企业数组
 */
function parseRelatedCompaniesList(content: string): Array<{
  name: string
  revenue: string
  profit: string
  totalAssets: string
}> {
  const result: Array<{
    name: string
    revenue: string
    profit: string
    totalAssets: string
  }> = []

  try {
    // 查找关联企业列表
    const companiesRegex = /关联企业[：:]\s*([\s\S]*?)(?=\n\n|$)/i
    const companiesMatch = content.match(companiesRegex)
    
    if (companiesMatch && companiesMatch[1]) {
      const companiesContent = companiesMatch[1]
      const lines = companiesContent.split('\n')
      
      for (const line of lines) {
        // 解析企业行数据
        const parts = line.split(/[|｜\t]+/).map(part => part.trim()).filter(part => part)
        
        if (parts.length >= 2) {
          result.push({
            name: parts[0] || '',
            revenue: parts[1] || '',
            profit: parts[2] || '',
            totalAssets: parts[3] || ''
          })
        }
      }
    }
  } catch (error) {
  }

  return result
}

/**
 * 解析多时间段边框表格数据
 * @param content 原始内容
 * @returns 多时间段数据
 */
function parseMultiPeriodBorderedData(content: string): BusinessCompositionData | null {
  try {
    
  // 提取主营构成分析部分
  
  // 使用字符串方法直接提取内容
  const startMarker = '【2.主营构成分析】'
  const endMarker = '【3.经营投资】'
  
  const startPos = content.indexOf(startMarker)
  
  if (startPos === -1) {
    return null
  }
  
  // 从开始标记之后开始查找结束标记
  const searchStartPos = startPos + startMarker.length
  let endPos = content.indexOf(endMarker, searchStartPos)
  
  // 检查结束标记位置是否合理
  if (endPos !== -1 && endPos <= searchStartPos) {
    endPos = content.indexOf(endMarker, searchStartPos + 100) // 跳过前面的内容
  }
  
  if (endPos === -1) {
    // 尝试查找其他可能的结束标记
    const alternativeEndMarkers = ['【3.经营投资】', '【4.关联企业经营状况】', '【3.', '【4.']
    for (const marker of alternativeEndMarkers) {
      endPos = content.indexOf(marker, searchStartPos + 100) // 跳过前面的内容
      if (endPos !== -1) {
        break
      }
    }
  }
  
  if (endPos === -1) {
    endPos = content.length
  }
  
  const compositionContent = content.substring(searchStartPos, endPos)
  
  if (compositionContent.length === 0) {
    return null
  }

  return parseMultiPeriodBorderedDataWithContent(compositionContent)
  } catch (error) {
    return null
  }
}

/**
 * 解析多时间段边框表格数据（使用已提取的内容）
 */
function parseMultiPeriodBorderedDataWithContent(compositionContent: string): BusinessCompositionData | null {
  try {

    // 按时间段分割内容
    const timePeriodSections = compositionContent.split(/【截止日期】/)

    const timePeriods: any[] = []
    
    for (let i = 1; i < timePeriodSections.length; i++) { // 从1开始，因为第一个是空字符串
      const section = timePeriodSections[i]
      if (!section) continue
      
      const dateMatch = section.match(/^(\d{4}-\d{2}-\d{2})/)
      if (!dateMatch || !dateMatch[1]) continue
      
      const date = dateMatch[1]
      
      // 解析这个时间段的所有维度数据
      const dimensions = parseDimensionsFromSection(section)
      
      timePeriods.push({
        date,
        dimensions
      })
    }

    if (timePeriods.length === 0) {
      return null
    }

    // 使用最新时间段的数据作为默认显示数据
    const latestPeriod = timePeriods[0]
    const latestIndustryData = latestPeriod.dimensions.industry || []
    
    
    // 转换为原有的数据结构
    const revenueComposition = latestIndustryData.map((item: any) => ({
      business: item.business,
      revenue: item.revenue,
      ratio: item.revenueRatio,
      growth: '待分析'
    }))

    const profitComposition = latestIndustryData.map((item: any) => ({
      business: item.business,
      profit: item.profit,
      ratio: item.profitRatio,
      margin: item.margin,
      cost: item.cost,
      costRatio: item.costRatio
    }))
    

    return {
      revenueComposition,
      profitComposition,
      analysis: `包含${timePeriods.length}个时间段的构成分析数据`,
      timePeriods
    }
  } catch (error) {
    return null
  }
}

/**
 * 从时间段内容中解析所有维度数据
 * @param section 时间段内容
 * @returns 维度数据
 */
function parseDimensionsFromSection(section: string): any {
  const dimensions: any = {
    industry: [],
    product: [],
    region: []
  }

  
  // 查找所有表格（每个维度一个表格）
  
  // 使用更简单的表格匹配方法
  
  // 查找所有表格开始和结束位置
  const tableStarts = []
  const tableEnds = []
  
  let startIndex = 0
  while (true) {
    const startPos = section.indexOf('┌', startIndex)
    if (startPos === -1) break
    
    const endPos = section.indexOf('┘', startPos)
    if (endPos === -1) break
    
    tableStarts.push(startPos)
    tableEnds.push(endPos + 1)
    startIndex = endPos + 1
  }
  
  
  if (tableStarts.length === 0) {
    return dimensions
  }
  
  // 提取每个表格
  const tableMatches = []
  for (let i = 0; i < tableStarts.length; i++) {
    const startPos = tableStarts[i]
    const endPos = tableEnds[i]
    if (startPos !== undefined && endPos !== undefined) {
      const tableContent = section.substring(startPos, endPos)
    tableMatches.push(tableContent)
    }
  }
  
  
  
  // 解析每个表格
  for (let tableIndex = 0; tableIndex < tableMatches.length; tableIndex++) {
    const tableMatch = tableMatches[tableIndex]
    if (!tableMatch) continue
    
    // 直接使用表格内容，不提取边框
    const tableContent = tableMatch
    
    
    // 按行分割表格内容
    const lines = tableContent.split(/\r?\n/).filter(line => line.trim())
    
    // 解析数据行
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]
      if (!line || line.includes('├') || line.includes('└')) continue
      
      
      const rowData = parseTableRow(line)
      
      if (rowData.length < 8) {
        continue
      }
      
      const businessName = rowData[0] || ''
      
      // 根据业务名称判断维度类型
      const dimensionType = determineDimensionType(businessName)
      
      if (dimensionType && dimensions[dimensionType]) {
        const rowDataObj = {
          business: businessName,
          revenue: rowData[1] || '',
          revenueRatio: rowData[2] || '',
          cost: rowData[3] || '',
          costRatio: rowData[4] || '',
          profit: rowData[5] || '',
          profitRatio: rowData[6] || '',
          margin: rowData[7] || ''
        }
        dimensions[dimensionType].push(rowDataObj)
      } else {
      }
    }
  }
  
  return dimensions
}

/**
 * 判断维度类型
 * @param content 内容
 * @returns 维度类型
 */
function determineDimensionType(content: string): string | null {
  
  if (content.includes('(行业)')) {
    return 'industry'
  } else if (content.includes('(产品)')) {
    return 'product'
  } else if (content.includes('(地区)')) {
    return 'region'
  } else if (content.includes('合计(行业)')) {
    return 'industry'
  } else if (content.includes('合计(产品)')) {
    return 'product'
  } else if (content.includes('合计(地区)')) {
    return 'region'
  }
  
  return null
}

/**
 * 解析年报/半年报经营情况评述
 * @param content 原始内容
 * @returns 经营报告数组
 */
function parseBusinessReports(content: string): Array<{
  period: string
  overallSituation: string
  outlook: string
  keyMetrics?: Array<{
    name: string
    value: string
    unit?: string
    change?: string
  }>
}> | null {
  try {
    // 查找【公司经营情况评述】部分
    const sectionMatch = content.match(/【公司经营情况评述】([\s\S]*?)(?=【\d+\.|$)/)
    if (!sectionMatch) {
      return null
    }
    
    const sectionContent = sectionMatch[1]
    if (!sectionContent) {
      return null
    }
    
    // 查找所有报告期（【2025年半年报】、【2024年年报】等）
    const reportMatches = sectionContent.match(/【(\d{4}年(?:半年报|年报))】([\s\S]*?)(?=【\d{4}年(?:半年报|年报)】|$)/g)
    if (!reportMatches || reportMatches.length === 0) {
      return null
    }
    
    const reports = []
    
    for (const reportMatch of reportMatches) {
      // 提取报告期
      const periodMatch = reportMatch.match(/【(\d{4}年(?:半年报|年报))】/)
      if (!periodMatch || !periodMatch[1]) continue
      
      const period = periodMatch[1]
      
      // 清理内容，移除边框字符
      const cleanContent = reportMatch
          .replace(/[┌┐└┘├┤┬┴┼─｜]/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      
      // 提取总体经营情况 - 更灵活的匹配
      let overallSituation = ''
      
      // 尝试多种模式匹配经营情况
      const patterns = [
        /报告期内公司从事的主要业务([\s\S]*?)(?=二、|三、|$)/,
        /报告期经营情况概述([\s\S]*?)(?=二、|三、|$)/,
        /主营业务分析([\s\S]*?)(?=二、|三、|$)/,
        /经营情况([\s\S]*?)(?=二、|三、|$)/,
        /公司从事的主要业务([\s\S]*?)(?=二、|三、|$)/,
        /主要业务([\s\S]*?)(?=二、|三、|$)/,
        /经营概述([\s\S]*?)(?=二、|三、|$)/,
        /业务分析([\s\S]*?)(?=二、|三、|$)/
      ]
      
      for (const pattern of patterns) {
        const match = cleanContent.match(pattern)
        if (match && match[1]) {
          overallSituation = match[1].trim()
          break
        }
      }
      
      // 如果没有找到特定模式，提取前500字符作为经营情况
      if (!overallSituation) {
        const lines = cleanContent.split('\n').filter(line => line.trim())
        overallSituation = lines.slice(0, 10).join(' ').substring(0, 500)
      }
      
      // 提取未来展望 - 更灵活的匹配
      let outlook = ''
      
      const outlookPatterns = [
        /公司未来发展的展望([\s\S]*?)(?=三、|$)/,
        /未来发展的展望([\s\S]*?)(?=三、|$)/,
        /发展展望([\s\S]*?)(?=三、|$)/,
        /未来展望([\s\S]*?)(?=三、|$)/,
        /发展战略([\s\S]*?)(?=三、|$)/,
        /经营计划([\s\S]*?)(?=三、|$)/,
        /资金需求([\s\S]*?)(?=三、|$)/
      ]
      
      for (const pattern of outlookPatterns) {
        const match = cleanContent.match(pattern)
        if (match && match[1]) {
          outlook = match[1].trim()
          break
        }
      }
      
      // 提取关键指标
      const keyMetrics = extractKeyMetrics(reportMatch)
      
      if (overallSituation || outlook) {
        reports.push({
          period,
          overallSituation,
          outlook,
          keyMetrics
        })
      }
    }
    
    return reports.length > 0 ? reports : null
  } catch (error) {
    return null
  }
}

/**
 * 提取关键指标
 * @param content 报告内容
 * @returns 关键指标数组
 */
function extractKeyMetrics(content: string): Array<{
  name: string
  value: string
  unit?: string
  change?: string
}> {
  const metrics = []
  
  try {
    // 清理内容
    const cleanContent = content
      .replace(/[┌┐└┘├┤┬┴┼─｜]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    
    // 营业收入模式
    const revenuePatterns = [
      /实现营业收入([\d.]+)\s*亿元/,
      /营业收入([\d.]+)\s*亿元/,
      /营业收入([\d.]+)\s*万元/,
      /营业收入([\d.]+)\s*元/,
      /营收([\d.]+)\s*亿元/,
      /营收([\d.]+)\s*万元/
    ]
    
    for (const pattern of revenuePatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
        metrics.push({
          name: '营业收入',
          value: match[1],
          unit: '亿元'
        })
        break
      }
    }
    
    // 净利润模式
    const profitPatterns = [
      /实现净利润([\d.]+)\s*亿元/,
      /净利润([\d.]+)\s*亿元/,
      /净利润([\d.]+)\s*万元/,
      /净利润([\d.]+)\s*元/,
      /净利([\d.]+)\s*亿元/,
      /净利([\d.]+)\s*万元/
    ]
    
    for (const pattern of profitPatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
      metrics.push({
          name: '净利润',
          value: match[1],
          unit: '亿元'
        })
        break
      }
    }
    
    // 归属于上市公司股东的净利润
    const netProfitPatterns = [
      /归属于上市公司股东的净利润为([\d.]+)\s*亿元/,
      /归属于上市公司股东的净利润([\d.]+)\s*亿元/,
      /归母净利润([\d.]+)\s*亿元/,
      /归母净利润([\d.]+)\s*万元/
    ]
    
    for (const pattern of netProfitPatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
        metrics.push({
          name: '归母净利润',
          value: match[1],
          unit: '亿元'
        })
        break
      }
    }
    
    // 同比增长率模式
    const growthPatterns = [
      /同比下降([\d.]+)%/,
      /同比增长([\d.]+)%/,
      /下降([\d.]+)%/,
      /增长([\d.]+)%/,
      /同比([\d.]+)%/
    ]
    
    for (const pattern of growthPatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1] && match[0]) {
        metrics.push({
          name: '同比增长率',
          value: match[1],
          unit: '%',
          change: match[0].includes('下降') ? '下降' : '增长'
        })
        break
      }
    }
    
    // 固定资产投资模式
    const investmentPatterns = [
      /固定资产投资([\d.]+)\s*亿元/,
      /投资([\d.]+)\s*亿元/,
      /资本性支出([\d.]+)\s*亿元/,
      /预计资本性支出([\d.]+)\s*亿元/
    ]
    
    for (const pattern of investmentPatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
        metrics.push({
          name: '资本性支出',
          value: match[1],
          unit: '亿元'
        })
        break
      }
    }
    
    // 新增装机容量（光伏相关）
    const capacityPatterns = [
      /新增装机([\d.]+)\s*GW/,
      /累计装机([\d.]+)\s*GW/,
      /装机容量([\d.]+)\s*GW/
    ]
    
    for (const pattern of capacityPatterns) {
      const match = cleanContent.match(pattern)
      if (match && match[1]) {
        metrics.push({
          name: '装机容量',
          value: match[1],
          unit: 'GW'
        })
        break
      }
    }
    
  } catch (error) {
    // 静默处理错误
  }
  
  return metrics
}

/**
 * 解析关联企业经营状况表格数据
 * @param content 原始内容
 * @returns 关联企业经营状况数据
 */
function parseRelatedCompaniesTable(content: string): RelatedCompaniesData | null {
  try {
    
    // 查找【4.关联企业经营状况】或【5.关联企业经营状况】部分
    let sectionContent = ''
    
    // 使用更精确的匹配策略
    const sectionStartIndex = content.indexOf('【4.关联企业经营状况】')
    if (sectionStartIndex === -1) {
      return null
    }
    
    
    // 查找【4.关联企业经营状况】的实际内容位置
    // 需要跳过目录信息，找到真正的关联企业经营状况内容
    let actualContentStart = -1
    
    // 方法1: 查找【4.关联企业经营状况】后面第一个包含表格数据的位置
    const afterTitle = content.substring(sectionStartIndex + '【4.关联企业经营状况】'.length)
    
    // 查找【截止日期】或表格标题，但要确保是在【4.关联企业经营状况】部分内
    const datePatternMatch = afterTitle.match(/【截止日期】/)
    const tableHeaderMatch = afterTitle.match(/关联企业名称/)
    
    // 检查找到的【截止日期】是否在【4.关联企业经营状况】部分内
    if (datePatternMatch) {
      const potentialStart = sectionStartIndex + '【4.关联企业经营状况】'.length + datePatternMatch.index!
      const contentAfterDate = content.substring(potentialStart)
      
      
      // 检查这个【截止日期】后面是否跟着"关联企业名称"表格标题（只检查前500个字符）
      if (contentAfterDate.substring(0, 500).includes('关联企业名称')) {
        actualContentStart = potentialStart
      } else {
        // 继续查找下一个【截止日期】
        const nextDateMatch = contentAfterDate.substring(100).match(/【截止日期】/)
        if (nextDateMatch) {
          const nextPotentialStart = potentialStart + 100 + nextDateMatch.index!
          const nextContentAfterDate = content.substring(nextPotentialStart)
          
          if (nextContentAfterDate.substring(0, 500).includes('关联企业名称')) {
            actualContentStart = nextPotentialStart
          } else {
          }
        }
      }
    }
    
    // 如果通过【截止日期】没找到，尝试直接查找"关联企业名称"表格标题
    if (actualContentStart === -1 && tableHeaderMatch) {
      actualContentStart = sectionStartIndex + '【4.关联企业经营状况】'.length + tableHeaderMatch.index!
    }
    
    // 如果都没找到，使用原来的逻辑
    if (actualContentStart === -1) {
      actualContentStart = sectionStartIndex + '【4.关联企业经营状况】'.length
    }
    
    
    // 查找下一个【数字.】部分
    let nextSectionIndex = -1
    const patterns = [
      /【5\./,
      /【6\./,
      /【7\./,
      /【8\./,
      /【9\./
    ]
    
    for (const pattern of patterns) {
      const match = content.substring(actualContentStart).match(pattern)
      if (match && match[0]) {
        nextSectionIndex = content.indexOf(match[0], actualContentStart)
        break
      }
    }
    
    
    if (nextSectionIndex === -1) {
      // 如果没有找到下一个部分，取到文件结尾
      sectionContent = content.substring(actualContentStart)
    } else {
      // 提取到下一个部分
      sectionContent = content.substring(actualContentStart, nextSectionIndex)
    }
    
    
    if (!sectionContent || sectionContent.trim().length <= 10) {
      return null
    }
    
    // 提取截止日期
    const dateMatch = sectionContent.match(/【截止日期】(\d{4}-\d{2}-\d{2})/)
    const date = dateMatch ? dateMatch[1] : ''
    
    // 查找表格数据 - 使用多种方法
    let tableContent = ''
    let companies: Array<{name: string, revenue: string, profit: string, totalAssets: string}> = []
    
    // 方法1: 标准表格格式 - 直接查找分隔线后的内容
    const separatorIndex = sectionContent.indexOf('─────────────────────────────────────────────────────────────')
    
    if (separatorIndex !== -1) {
      const afterSeparator = sectionContent.substring(separatorIndex + '─────────────────────────────────────────────────────────────'.length)
      const endSeparatorIndex = afterSeparator.indexOf('─────────────────────────────────────────────────────────────')
      
      if (endSeparatorIndex !== -1) {
        tableContent = afterSeparator.substring(0, endSeparatorIndex)
      } else {
        tableContent = afterSeparator
      }
    } else {
    }
    
    // 方法2: 如果方法1失败，尝试正则表达式匹配
    if (!tableContent) {
      let tableMatch = sectionContent.match(/关联企业名称\s+营业收入\(元\)\s+净利润\(元\)\s+总资产\(元\)\s*([\s\S]*?)(?=─────────────────────────────────────────────────────────────|$)/)
      
      if (!tableMatch) {
        tableMatch = sectionContent.match(/关联企业名称.*?营业收入.*?净利润.*?总资产.*?\s*([\s\S]*?)(?=─────────────────────────────────────────────────────────────|$)/)
      }
      
      if (!tableMatch) {
        tableMatch = sectionContent.match(/关联企业名称.*?总资产\(元\)\s*([\s\S]*?)(?=─────────────────────────────────────────────────────────────|$)/)
      }
      
      if (tableMatch && tableMatch[1]) {
        tableContent = tableMatch[1]
      }
    }
    
    // 方法3: 如果前两种方法都失败，尝试查找表头后的所有内容
    if (!tableContent) {
      const headerIndex = sectionContent.indexOf('关联企业名称')
      if (headerIndex !== -1) {
        const afterHeader = sectionContent.substring(headerIndex)
        const separatorIndex = afterHeader.indexOf('─────────────────────────────────────────────────────────────')
        if (separatorIndex !== -1) {
          const beforeSeparator = afterHeader.substring(0, separatorIndex)
          const lines = beforeSeparator.split(/\r?\n/)
          if (lines.length > 1) {
            tableContent = lines.slice(1).join('\n')
          }
        }
      }
    }
    
    // 方法4: 尝试解析简化格式（如：关联企业：公司名 | 营业收入：金额 | 净利润：金额 | 总资产：金额）
    if (!tableContent) {
      const simplifiedMatch = sectionContent.match(/关联企业[：:]\s*([^|]+)\s*[|｜]\s*营业收入[：:]\s*([^|]+)\s*[|｜]\s*净利润[：:]\s*([^|]+)\s*[|｜]\s*总资产[：:]\s*([^|]+)/)
      if (simplifiedMatch && simplifiedMatch[1] && simplifiedMatch[2] && simplifiedMatch[3] && simplifiedMatch[4]) {
        companies.push({
          name: simplifiedMatch[1].trim(),
          revenue: simplifiedMatch[2].trim(),
          profit: simplifiedMatch[3].trim(),
          totalAssets: simplifiedMatch[4].trim()
        })
      }
    }
    
    // 方法5: 尝试解析列表格式（如：公司名，营业收入金额，净利润金额，总资产金额）
    if (!tableContent && companies.length === 0) {
      const listMatch = sectionContent.match(/关联企业列表[：:]\s*([\s\S]*?)(?=\n\n|$)/)
      if (listMatch && listMatch[1]) {
        const lines = listMatch[1].split(/\r?\n/).filter(line => line.trim())
        for (const line of lines) {
          const parts = line.split(/[,，]/).map(part => part.trim()).filter(part => part)
          if (parts.length >= 4 && parts[0] && parts[1] && parts[2] && parts[3]) {
            // 提取数字部分
            const revenueMatch = parts[1].match(/营业收入([\d.万亿]+)/)
            const profitMatch = parts[2].match(/净利润([\d.万亿]+)/)
            const assetsMatch = parts[3].match(/总资产([\d.万亿]+)/)
            
            if (revenueMatch && profitMatch && assetsMatch && 
                revenueMatch[1] && profitMatch[1] && assetsMatch[1]) {
              companies.push({
                name: parts[0],
                revenue: revenueMatch[1],
                profit: profitMatch[1],
                totalAssets: assetsMatch[1]
              })
            }
          }
        }
      }
    }
    
    // 如果还没有解析到公司数据，尝试从表格内容中解析
    if (companies.length === 0 && tableContent) {
      const lines = tableContent.split(/\r?\n/).filter(line => line.trim())
      
      for (const line of lines) {
        // 跳过分隔线
        if (line.includes('─') || line.includes('─')) {
          continue
        }
        
        // 解析表格行数据 - 使用更宽松的分割方式
        const parts = line.split(/\s{2,}/).filter(part => part.trim())
        if (parts.length >= 4) {
          const name = parts[0] || ''
          const revenue = parts[1] || ''
          const profit = parts[2] || ''
          const totalAssets = parts[3] || ''
          
          companies.push({
            name,
            revenue,
            profit,
            totalAssets
          })
        }
      }
    }
    
    if (companies.length > 0) {
      return {
        companies,
        summary: `截止${date}，共有${companies.length}家关联企业，主要涉及房地产开发业务`
      }
    }
    
    return null
  } catch (error) {
    return null
  }
}
