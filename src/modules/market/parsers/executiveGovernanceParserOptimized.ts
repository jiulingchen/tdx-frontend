/**
 * 优化的高层治理数据解析器
 * 提供高性能的数据解析和缓存机制
 */
import type { 
  ExecutiveGovernanceData, 
  ExecutiveInfo, 
  BoardMember, 
  SupervisoryMember 
} from '../types/executiveGovernanceTypes'

// 解析缓存管理器
class ParseCacheManager {
  private cache = new Map<string, ExecutiveGovernanceData>()
  private readonly MAX_CACHE_SIZE = 20

  get(key: string): ExecutiveGovernanceData | null {
    return this.cache.get(key) || null
  }

  set(key: string, data: ExecutiveGovernanceData): void {
    // 清理过期缓存
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value
      if (firstKey !== undefined) {
        this.cache.delete(firstKey)
      }
    }
    
    this.cache.set(key, data)
  }

  clear(): void {
    this.cache.clear()
  }
}

// 全局缓存实例
const parseCache = new ParseCacheManager()

/**
 * 优化的高层治理数据解析函数
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export function parseExecutiveGovernanceOptimized(content: string): ExecutiveGovernanceData {
  // 生成缓存键
  const cacheKey = `executive-${content.length}-${content.slice(0, 50)}`
  
  // 检查缓存
  const cached = parseCache.get(cacheKey)
  if (cached) {
    return cached
  }

  // 如果内容为空，返回空数据结构
  if (!content || content.trim() === '') {
    const emptyData: ExecutiveGovernanceData = {
      symbol: '',
      companyName: '',
      updateDate: '',
      executives: [],
      boardMembers: [],
      supervisoryMembers: [],
      boardSize: 0,
      independentDirectorCount: 0,
      supervisorySize: 0,
      averageAge: 0,
      averageSalary: ''
    }
    parseCache.set(cacheKey, emptyData)
    return emptyData
  }

  // 性能监控
  const startTime = performance.now()

  // 清理和标准化内容
  const normalizedContent = normalizeContent(content)
  
  // 提取基本信息
  const basicInfo = extractBasicInfo(normalizedContent)
  
  // 解析所有人员信息（使用优化的解析器）
  const allPersons = parseAllPersonsOptimized(normalizedContent)
  
  // 根据职务分类
  const executives = classifyExecutives(allPersons)
  const boardMembers = classifyBoardMembers(allPersons)
  const supervisoryMembers = classifySupervisoryMembers(allPersons)

  // 计算统计数据
  const statistics = calculateStatistics(executives, boardMembers, supervisoryMembers)

  const result: ExecutiveGovernanceData = {
    ...basicInfo,
    executives,
    boardMembers,
    supervisoryMembers,
    ...statistics
  }

  // 缓存结果
  parseCache.set(cacheKey, result)

  // 性能监控
  const endTime = performance.now()
  if (endTime - startTime > 100) {
    // 静默记录性能问题
  }

  return result
}

/**
 * 标准化内容
 */
function normalizeContent(content: string): string {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 提取基本信息
 */
function extractBasicInfo(content: string): { symbol: string, companyName: string, updateDate: string } {
  const symbolMatch = content.match(/◇(\d{6})\s+(\S+)/)
  const updateDateMatch = content.match(/更新日期：(\d{4}-\d{2}-\d{2})/)
  
  return {
    symbol: symbolMatch?.[1] || '',
    companyName: symbolMatch?.[2] || '',
    updateDate: updateDateMatch?.[1] || ''
  }
}

/**
 * 优化的所有人员信息解析
 */
function parseAllPersonsOptimized(content: string): ExecutiveInfo[] {
  const persons: ExecutiveInfo[] = []
  
  // 查找高管列表表格
  const tableMatch = content.match(/【2\.高管列表】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!tableMatch || !tableMatch[1]) return persons
  
  const tableContent = tableMatch[1]
  
  // 优化的行解析
  const lines = tableContent.split('\n')
  const dataLines = lines.filter(line => 
    line.includes('｜') && 
    !/^\s*[├─┼┴┬]+/.test(line.trim()) &&
    !line.includes('姓名') // 排除表头
  )
  
  // 批量解析行数据
  for (const line of dataLines) {
    const person = parsePersonInfoOptimized(line)
    if (person.name) {
      persons.push(person)
    }
  }
  
  return persons
}

/**
 * 优化的个人信息解析
 */
function parsePersonInfoOptimized(row: string): ExecutiveInfo {
  const columns = row
    .split('｜')
    .map(col => col.trim())
    .filter(col => col)

  if (columns.length < 3) {
    return createEmptyExecutiveInfo()
  }

  return {
    name: columns[0] || '',
    position: columns[2] || '',
    gender: columns[1] || '',
    age: '',
    education: columns[3] || '',
    termStart: '',
    termEnd: '',
    salary: columns[4] || '',
    shares: columns[5] || '',
    shareRatio: '',
    resume: ''
  }
}

/**
 * 创建空的执行信息
 */
function createEmptyExecutiveInfo(): ExecutiveInfo {
  return {
    name: '',
    position: '',
    gender: '',
    age: '',
    education: '',
    termStart: '',
    termEnd: '',
    salary: '',
    shares: '',
    shareRatio: '',
    resume: ''
  }
}

/**
 * 分类高管
 */
function classifyExecutives(allPersons: ExecutiveInfo[]): ExecutiveInfo[] {
  return allPersons.filter(person => 
    person.position.includes('总经理') || 
    person.position.includes('副总经理') || 
    person.position.includes('财务总监') || 
    person.position.includes('董秘') ||
    person.position.includes('总工程师') ||
    person.position.includes('总经理助理')
  )
}

/**
 * 分类董事会成员
 */
function classifyBoardMembers(allPersons: ExecutiveInfo[]): BoardMember[] {
  return allPersons.filter(person => 
    person.position.includes('董事') || 
    person.position.includes('董事长')
  ).map(person => ({
    ...person,
    isIndependent: person.position.includes('独立')
  } as BoardMember))
}

/**
 * 分类监事会成员
 */
function classifySupervisoryMembers(allPersons: ExecutiveInfo[]): SupervisoryMember[] {
  return allPersons.filter(person => 
    person.position.includes('监事') || 
    person.position.includes('监事会主席')
  )
}

/**
 * 计算统计数据
 */
function calculateStatistics(
  executives: ExecutiveInfo[], 
  boardMembers: BoardMember[], 
  supervisoryMembers: SupervisoryMember[]
): {
  boardSize: number,
  independentDirectorCount: number,
  supervisorySize: number,
  averageAge: number,
  averageSalary: string
} {
  const boardSize = boardMembers.length
  const independentDirectorCount = boardMembers.filter(member => member.isIndependent).length
  const supervisorySize = supervisoryMembers.length
  
  // 计算平均年龄
  const allAges = [...executives, ...boardMembers, ...supervisoryMembers]
    .map(person => parseInt(person.age) || 0)
    .filter(age => age > 0)
  const averageAge = allAges.length > 0 ? Math.round(allAges.reduce((sum, age) => sum + age, 0) / allAges.length) : 0

  // 计算平均薪酬
  const allSalaries = [...executives, ...boardMembers, ...supervisoryMembers]
    .map(person => parseSalary(person.salary))
    .filter(salary => salary > 0)
  const averageSalary = allSalaries.length > 0 ? formatSalary(allSalaries.reduce((sum, salary) => sum + salary, 0) / allSalaries.length) : ''

  return {
    boardSize,
    independentDirectorCount,
    supervisorySize,
    averageAge,
    averageSalary
  }
}

/**
 * 解析薪酬数字
 */
function parseSalary(salary: string): number {
  if (!salary) return 0
  
  // 移除所有非数字字符，保留小数点
  const cleanSalary = salary.replace(/[^\d.]/g, '')
  const num = parseFloat(cleanSalary)
  
  // 如果包含"万"，乘以10000
  if (salary.includes('万')) {
    return num * 10000
  }
  
  // 如果包含"亿"，乘以100000000
  if (salary.includes('亿')) {
    return num * 100000000
  }
  
  return isNaN(num) ? 0 : num
}

/**
 * 格式化薪酬显示
 */
function formatSalary(salary: number): string {
  if (salary >= 100000000) {
    return `${(salary / 100000000).toFixed(2)}亿`
  } else if (salary >= 10000) {
    return `${(salary / 10000).toFixed(2)}万`
  } else {
    return `${salary.toFixed(2)}元`
  }
}

/**
 * 格式化日期显示
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN')
  } catch {
    return dateStr
  }
}

/**
 * 格式化金额显示
 */
export function formatAmount(amount: string): string {
  if (!amount) return ''
  
  // 如果已经是格式化后的金额（包含"亿"、"万"等），直接返回
  if (amount.includes('亿') || amount.includes('万') || amount.includes('元')) {
    return amount
  }
  
  // 尝试解析数字
  const num = parseFloat(amount.replace(/,/g, ''))
  if (isNaN(num)) return amount
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  } else {
    return `${num.toFixed(2)}元`
  }
}

// 导出工具函数
export const executiveGovernanceParseUtils = {
  clearCache: () => parseCache.clear(),
  parseOptimized: parseExecutiveGovernanceOptimized
}
