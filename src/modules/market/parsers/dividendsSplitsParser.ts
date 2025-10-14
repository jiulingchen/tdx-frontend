/**
 * 分红扩股数据解析器
 * 解析API返回的content数据，提取分红扩股相关信息
 */

// 分红扩股数据类型定义
export interface DividendsSplitsData {
  // 基本信息
  symbol: string
  companyName: string
  updateDate: string
  
  // 潜在能力
  potentialBonusAbility: boolean
  potentialDividendAbility: boolean
  potentialRightsIssueAbility: boolean
  consecutiveNoDividendPeriods: number
  
  // 统计数据
  additionalIssueCount: number
  additionalIssueTotalAmount: string
  dividendCount: number
  dividendTotalAmount: string
  bonusCount: number
  capitalExpansionMultiple: string
  rightsIssueCount: number
  rightsIssueTotalAmount: string
  
  // 分红历史
  dividendHistory: DividendRecord[]
  
  
}

// 分红记录
export interface DividendRecord {
  year: string
  dividendPlan: string
  roe: string
  eps: string
  dividendPayoutRatio: string
  status: string
  registrationDate?: string
  announcementDate?: string
  exDividendDate?: string
  paymentDate?: string
  remarks?: string
}



/**
 * 解析分红扩股数据
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export function parseDividendsSplits(content: string): DividendsSplitsData {
  // 如果内容为空，返回空数据结构
  if (!content || content.trim() === '') {
    return {
      symbol: '',
      companyName: '',
      updateDate: '',
      potentialBonusAbility: false,
      potentialDividendAbility: false,
      potentialRightsIssueAbility: false,
      consecutiveNoDividendPeriods: 0,
      dividendCount: 0,
      dividendTotalAmount: '',
      bonusCount: 0,
      capitalExpansionMultiple: '',
      additionalIssueCount: 0,
      additionalIssueTotalAmount: '',
      rightsIssueCount: 0,
      rightsIssueTotalAmount: '',
      dividendHistory: []
    }
  }

  // 清理和标准化内容
  const normalizedContent = content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t')
  
  // 提取基本信息 - 根据实际数据格式调整
  const symbolMatch = normalizedContent.match(/◇(\d{6})\s+(\S+)/)
  const updateDateMatch = normalizedContent.match(/更新日期：(\d{4}-\d{2}-\d{2})/)
  
  const symbol = symbolMatch?.[1] || ''
  const companyName = symbolMatch?.[2] || ''
  const updateDate = updateDateMatch?.[1] || ''

  // 提取潜在能力信息 - 根据实际表格格式调整
  const potentialBonusMatch = normalizedContent.match(/是否有潜在送转股能力\s*[｜\s]*(\S+)/)
  const potentialDividendMatch = normalizedContent.match(/是否有潜在派现能力\s*[｜\s]*(\S+)/)
  const potentialRightsMatch = normalizedContent.match(/是否有潜在配股资格\s*[｜\s]*(\S+)/)
  const noDividendMatch = normalizedContent.match(/已连续几期未分红\s*[｜\s]*(\d+)/)

  // 提取统计数据 - 根据实际表格格式调整
  const additionalIssueCountMatch = normalizedContent.match(/增发次数\s*[｜\s]*(\d+)/)
  const additionalIssueAmountMatch = normalizedContent.match(/增发募资总额\(元\)\s*[｜\s]*([^｜\n]+)/)
  const dividendCountMatch = normalizedContent.match(/派现次数\s*[｜\s]*(\d+)/)
  const dividendAmountMatch = normalizedContent.match(/派现总额\(元\)\s*[｜\s]*([^｜\n]+)/)
  const bonusCountMatch = normalizedContent.match(/送转股次数\s*[｜\s]*(\d+)/)
  const capitalExpansionMatch = normalizedContent.match(/股本扩张倍数\s*[｜\s]*([^｜\n]+)/)
  const rightsIssueCountMatch = normalizedContent.match(/配股次数\s*[｜\s]*(\d+)/)
  const rightsIssueAmountMatch = normalizedContent.match(/配股募资总额\(元\)\s*[｜\s]*([^｜\n]+)/)

  // 解析分红历史
  const dividendHistory = parseDividendHistory(normalizedContent)

  return {
    symbol,
    companyName,
    updateDate,
    potentialBonusAbility: potentialBonusMatch?.[1] === '是',
    potentialDividendAbility: potentialDividendMatch?.[1] === '是',
    potentialRightsIssueAbility: potentialRightsMatch?.[1] === '是',
    consecutiveNoDividendPeriods: parseInt(noDividendMatch?.[1] || '0'),
    additionalIssueCount: parseInt(additionalIssueCountMatch?.[1] || '0'),
    additionalIssueTotalAmount: additionalIssueAmountMatch?.[1]?.trim() || '',
    dividendCount: parseInt(dividendCountMatch?.[1] || '0'),
    dividendTotalAmount: dividendAmountMatch?.[1]?.trim() || '',
    bonusCount: parseInt(bonusCountMatch?.[1] || '0'),
    capitalExpansionMultiple: capitalExpansionMatch?.[1]?.trim() || '',
    rightsIssueCount: parseInt(rightsIssueCountMatch?.[1] || '0'),
    rightsIssueTotalAmount: rightsIssueAmountMatch?.[1]?.trim() || '',
    dividendHistory
  }
}

/**
 * 解析分红历史
 */
function parseDividendHistory(content: string): DividendRecord[] {
  const records: DividendRecord[] = []
  
  // 查找分红表格 - 修正匹配模式，处理可能被截断的表格
  const dividendTableMatch = content.match(/【分红】[\s\S]*?┌──────┬([\s\S]*?)(?:└──────┴|$)/)
  if (!dividendTableMatch) return records
  
  const tableContent = dividendTableMatch[1]
  
  // 解析表格行 - 修正分割模式，处理所有行
  const rows = tableContent?.split('├──────┼').filter(row => row.trim() && !row.includes('分红年度')) || []
  
  for (const row of rows) {
    // 提取年份
    const yearMatch = row.match(/｜\s*(\d{4}-\d{2}-\d{2})\s*｜/)
    if (!yearMatch) continue
    
    const year = yearMatch[1] || ''
    
    // 提取分红方案 - 可能跨多行
    const planLines = row.split('\n').filter(line => line.trim())
    let dividendPlan = ''
    let roe = ''
    let eps = ''
    let payoutRatio = ''
    
    // 查找包含分红方案的行
    for (const line of planLines) {
      if (line.includes('派') && line.includes('元')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('进展说明:')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('股权登记日:')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('实施公告日:')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('除权除息日:')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('红利发放日:')) {
        dividendPlan += line.trim() + ' '
      }
      if (line.includes('备注:')) {
        dividendPlan += line.trim() + ' '
      }
    }
    
    // 提取ROE、EPS、股利支付率 - 修正匹配模式
    const metricsMatch = row.match(/｜\s*([^｜]*%)\s*｜\s*([^｜]*)\s*｜\s*([^｜]*)\s*｜/)
    
    if (metricsMatch) {
      roe = metricsMatch[1]?.trim() || ''
      eps = metricsMatch[2]?.trim() || ''
      payoutRatio = metricsMatch[3]?.trim() || ''
    }
    
    // 提取状态和日期信息
    const statusMatch = dividendPlan.match(/进展说明:([^｜\n]+)/)
    const registrationMatch = dividendPlan.match(/股权登记日:([^｜\n]+)/)
    const announcementMatch = dividendPlan.match(/实施公告日:([^｜\n]+)/)
    const exDividendMatch = dividendPlan.match(/除权除息日:([^｜\n]+)/)
    const paymentMatch = dividendPlan.match(/红利发放日:([^｜\n]+)/)
    
    records.push({
      year,
      dividendPlan: dividendPlan.trim() || '',
      roe,
      eps,
      dividendPayoutRatio: payoutRatio,
      status: statusMatch?.[1]?.trim() || '',
      registrationDate: registrationMatch?.[1]?.trim(),
      announcementDate: announcementMatch?.[1]?.trim(),
      exDividendDate: exDividendMatch?.[1]?.trim(),
      paymentDate: paymentMatch?.[1]?.trim(),
      remarks: dividendPlan.includes('备注:') ? dividendPlan.split('备注:')[1]?.trim() : undefined
    })
  }
  
  return records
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
  const num = parseFloat(amount)
  if (isNaN(num)) return amount
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  } else {
    return `${num.toFixed(2)}元`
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
