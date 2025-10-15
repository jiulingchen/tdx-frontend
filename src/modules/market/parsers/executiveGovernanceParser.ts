/**
 * 高层治理数据解析器
 * 解析API返回的content数据，提取高层治理相关信息
 */

import type { 
  ExecutiveGovernanceData, 
  ExecutiveInfo, 
  BoardMember, 
  SupervisoryMember 
} from '../types/executiveGovernanceTypes'

/**
 * 解析高层治理数据
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export function parseExecutiveGovernance(content: string): ExecutiveGovernanceData {
  // 如果内容为空，返回空数据结构
  if (!content || content.trim() === '') {
    return {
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
  }

  // 清理和标准化内容（修正真实换行/制表符）
  const normalizedContent = content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, '\t')
  
  // 提取基本信息
  const symbolMatch = normalizedContent.match(/◇(\d{6})\s+(\S+)/)
  const updateDateMatch = normalizedContent.match(/更新日期：(\d{4}-\d{2}-\d{2})/)
  
  const symbol = symbolMatch?.[1] || ''
  const companyName = symbolMatch?.[2] || ''
  const updateDate = updateDateMatch?.[1] || ''

  // 解析高管信息（从【2.高管列表】中提取所有人员）
  const allPersons = parseAllPersons(normalizedContent)
  
  // 根据职务分类
  const executives = allPersons.filter(person => 
    person.position.includes('总经理') || 
    person.position.includes('副总经理') || 
    person.position.includes('财务总监') || 
    person.position.includes('董秘') ||
    person.position.includes('总工程师') ||
    person.position.includes('总经理助理')
  )
  
  const boardMembers = allPersons.filter(person => 
    person.position.includes('董事') || 
    person.position.includes('董事长')
  ).map(person => ({
    ...person,
    isIndependent: person.position.includes('独立')
  } as BoardMember))
  
  const supervisoryMembers = allPersons.filter(person => 
    person.position.includes('监事') || 
    person.position.includes('监事会主席')
  )

  // 计算统计数据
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
    symbol,
    companyName,
    updateDate,
    executives,
    boardMembers,
    supervisoryMembers,
    boardSize,
    independentDirectorCount,
    supervisorySize,
    averageAge,
    averageSalary
  }
}

/**
 * 解析所有人员信息
 */
function parseAllPersons(content: string): ExecutiveInfo[] {
  const persons: ExecutiveInfo[] = []
  
  // 查找高管列表表格（放宽分隔符匹配，兼容不同长度横线/表格字符）
  const tableMatch = content.match(/【2\.高管列表】[\s\S]*?┌[\s\S]*?\n([\s\S]*?)\n└/)
  if (!tableMatch) return persons
  
  const tableContent = tableMatch[1]
  // 以“｜”作为列分隔，按行切分
  const segments = tableContent.split('\n')
  const dataLines = segments.filter(line => line.includes('｜') && !line.includes('姓名'))
  const rows = dataLines
    .join('\n')
    .split(/\n(?=｜)/) // 以行首“｜”作为新纪录开始
    .map(r => r.trim())
    .filter(Boolean)
  
  for (const row of rows) {
    const person = parsePersonInfo(row, false)
    if (person.name) {
      persons.push(person as ExecutiveInfo)
    }
  }
  
  return persons
}

/**
 * 解析个人信息
 */
function parsePersonInfo(row: string, isBoardMember: boolean): Partial<ExecutiveInfo> {
  // 根据实际数据格式，使用更简单的方法解析
  // 表头: 姓名｜性别｜公司职务｜学历｜薪酬(元)｜持股数(股)
  const columns = row
    .replace(/\s+/g, ' ') // 压缩多余空白
    .split('｜')
    .map(col => col.trim())
    .filter(col => col)

  if (columns.length < 3) {
    return {}
  }

  const name = columns[0] || ''
  const gender = columns[1] || ''
  const position = columns[2] || ''
  const education = columns[3] || ''
  const salary = columns[4] || ''
  const shares = columns[5] || ''

  return {
    name,
    position,
    gender,
    age: '',
    education,
    termStart: '',
    termEnd: '',
    salary,
    shares,
    shareRatio: '',
    resume: ''
  }
}

/**
 * 解析任期信息
 */
function parseTerm(term: string): [string, string] {
  if (!term) return ['', '']
  
  // 尝试匹配日期范围
  const dateRangeMatch = term.match(/(\d{4}-\d{2}-\d{2})\s*[至到]\s*(\d{4}-\d{2}-\d{2})/)
  if (dateRangeMatch) {
    return [dateRangeMatch[1], dateRangeMatch[2]]
  }
  
  // 尝试匹配单个日期
  const singleDateMatch = term.match(/(\d{4}-\d{2}-\d{2})/)
  if (singleDateMatch) {
    return [singleDateMatch[1], '']
  }
  
  return ['', '']
}

/**
 * 解析持股信息
 */
function parseShares(shares: string): [string, string] {
  if (!shares) return ['', '']
  
  // 尝试匹配持股数量和比例
  const sharesMatch = shares.match(/([0-9,]+)\s*股\s*\(([0-9.]+%)\)/)
  if (sharesMatch) {
    return [sharesMatch[1], sharesMatch[2]]
  }
  
  // 尝试匹配只有数量
  const amountMatch = shares.match(/([0-9,]+)\s*股/)
  if (amountMatch) {
    return [amountMatch[1], '']
  }
  
  // 尝试匹配只有比例
  const ratioMatch = shares.match(/([0-9.]+%)/)
  if (ratioMatch) {
    return ['', ratioMatch[1]]
  }
  
  return ['', '']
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

