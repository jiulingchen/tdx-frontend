// 财务数据解析器
// 用于解析财务分析API返回的content数据

// 财务指标接口 - 支持日期表头
export interface FinancialIndicator {
  name: string
  values: Record<string, {
    value: number | string
    unit?: string
    change?: number
  }>
}

// 财务指标数据结构
export interface FinancialIndicators {
  mainIndicators: FinancialIndicator[]
  solvencyIndicators: FinancialIndicator[]
  operationalIndicators: FinancialIndicator[]
  profitabilityIndicators: FinancialIndicator[]
  growthIndicators: FinancialIndicator[]
}

// 报表摘要接口
export interface ReportSummary {
  reportDate: string
  balanceSheet: FinancialItemDetail[]
  incomeStatement: FinancialItemDetail[]
  cashFlowStatement: FinancialItemDetail[]
}

export interface FinancialItemDetail {
  name: string
  values: Record<string, {
    value: number | string
    unit?: string
  }>
}

// 科目变化接口
export interface SubjectChange {
  title: string
  description: string
  date: string
  source: string
  type: string
}

// 环比分析接口
export interface RingAnalysisData {
  period: string
  items: RingAnalysisItem[]
}

export interface RingAnalysisItem {
  title: string
  description: string
  date: string
  source: string
  type: string
}

// 解析财务指标
export const parseFinancialIndicators = (content: string): FinancialIndicators => {
  const result: FinancialIndicators = {
    mainIndicators: [],
    solvencyIndicators: [],
    operationalIndicators: [],
    profitabilityIndicators: [],
    growthIndicators: []
  }

  // 统一处理换行符，将\r\n转换为\n
  const normalizedContent = content.replace(/\r\n/g, '\n')
  const lines = normalizedContent.split('\n')

  // 解析主要财务指标
  const mainIndicatorsStart = lines.findIndex(line => line.includes('【主要财务指标】'))
  if (mainIndicatorsStart !== -1) {
    const mainIndicatorsEnd = lines.findIndex((line, index) => 
      index > mainIndicatorsStart && (
        line.includes('【偿债能力指标】') || 
        line.includes('【运营能力指标】') || 
        line.includes('【盈利能力指标】') || 
        line.includes('【发展能力指标】') ||
        line.includes('【资产负债表摘要】') ||
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (mainIndicatorsEnd !== -1) {
      const mainIndicatorsContent = lines.slice(mainIndicatorsStart, mainIndicatorsEnd).join('\n')
      result.mainIndicators = parseTableDataWithDates(mainIndicatorsContent)
    }
  }

  // 解析偿债能力指标
  const solvencyStart = lines.findIndex(line => line.includes('【偿债能力指标】'))
  if (solvencyStart !== -1) {
    const solvencyEnd = lines.findIndex((line, index) => 
      index > solvencyStart && (
        line.includes('【运营能力指标】') || 
        line.includes('【盈利能力指标】') || 
        line.includes('【发展能力指标】') ||
        line.includes('【资产负债表摘要】') ||
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (solvencyEnd !== -1) {
      const solvencyContent = lines.slice(solvencyStart, solvencyEnd).join('\n')
      result.solvencyIndicators = parseTableDataWithDates(solvencyContent)
    }
  }

  // 解析运营能力指标
  const operationalStart = lines.findIndex(line => line.includes('【运营能力指标】'))
  if (operationalStart !== -1) {
    const operationalEnd = lines.findIndex((line, index) => 
      index > operationalStart && (
        line.includes('【盈利能力指标】') || 
        line.includes('【发展能力指标】') ||
        line.includes('【资产负债表摘要】') ||
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (operationalEnd !== -1) {
      const operationalContent = lines.slice(operationalStart, operationalEnd).join('\n')
      result.operationalIndicators = parseTableDataWithDates(operationalContent)
    }
  }

  // 解析盈利能力指标
  const profitabilityStart = lines.findIndex(line => line.includes('【盈利能力指标】'))
  if (profitabilityStart !== -1) {
    const profitabilityEnd = lines.findIndex((line, index) => 
      index > profitabilityStart && (
        line.includes('【发展能力指标】') ||
        line.includes('【资产负债表摘要】') ||
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (profitabilityEnd !== -1) {
      const profitabilityContent = lines.slice(profitabilityStart, profitabilityEnd).join('\n')
      result.profitabilityIndicators = parseTableDataWithDates(profitabilityContent)
    }
  }

  // 解析发展能力指标
  const growthStart = lines.findIndex(line => line.includes('【发展能力指标】'))
  if (growthStart !== -1) {
    const growthEnd = lines.findIndex((line, index) => 
      index > growthStart && (
        line.includes('【资产负债表摘要】') ||
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (growthEnd !== -1) {
      const growthContent = lines.slice(growthStart, growthEnd).join('\n')
      result.growthIndicators = parseTableDataWithDates(growthContent)
    }
  }

  return result
}

// 解析报表摘要
export const parseReportSummary = (content: string): ReportSummary => {
  const result: ReportSummary = {
    reportDate: '',
    balanceSheet: [],
    incomeStatement: [],
    cashFlowStatement: []
  }

  // 统一处理换行符，将\r\n转换为\n
  const normalizedContent = content.replace(/\r\n/g, '\n')
  const lines = normalizedContent.split('\n')

  // 解析资产负债表摘要
  const balanceSheetStart = lines.findIndex(line => line.includes('【资产负债表摘要】'))
  if (balanceSheetStart !== -1) {
    const balanceSheetEnd = lines.findIndex((line, index) => 
      index > balanceSheetStart && (
        line.includes('【利润表摘要】') ||
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (balanceSheetEnd !== -1) {
      const balanceSheetContent = lines.slice(balanceSheetStart, balanceSheetEnd).join('\n')
      result.balanceSheet = parseTableDataForSummary(balanceSheetContent)
    }
  }

  // 解析利润表摘要
  const incomeStatementStart = lines.findIndex(line => line.includes('【利润表摘要】'))
  if (incomeStatementStart !== -1) {
    const incomeStatementEnd = lines.findIndex((line, index) => 
      index > incomeStatementStart && (
        line.includes('【现金流量表摘要】') ||
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (incomeStatementEnd !== -1) {
      const incomeStatementContent = lines.slice(incomeStatementStart, incomeStatementEnd).join('\n')
      result.incomeStatement = parseTableDataForSummary(incomeStatementContent)
    }
  }

  // 解析现金流量表摘要
  const cashFlowStart = lines.findIndex(line => line.includes('【现金流量表摘要】'))
  if (cashFlowStart !== -1) {
    const cashFlowEnd = lines.findIndex((line, index) => 
      index > cashFlowStart && (
        line.includes('【科目变化】') ||
        line.includes('【环比分析】') ||
        index === lines.length - 1
      )
    )
    
    if (cashFlowEnd !== -1) {
      const cashFlowContent = lines.slice(cashFlowStart, cashFlowEnd).join('\n')
      result.cashFlowStatement = parseTableDataForSummary(cashFlowContent)
    }
  }

  return result
}

// 解析异动科目
export const parseSubjectChanges = (_content: string): SubjectChange[] => {
  // 这里需要根据实际数据格式实现解析逻辑
  return []
}

// 解析环比分析
export const parseRingAnalysis = (_content: string): RingAnalysisData => {
  // 这里需要根据实际数据格式实现解析逻辑
  return {
    period: '',
    items: []
  }
}

// 解析表格数据的辅助函数 - 支持日期表头（用于财务指标）
const parseTableDataWithDates = (tableContent: string): FinancialIndicator[] => {
  // 统一处理换行符，将\r\n转换为\n
  const normalizedContent = tableContent.replace(/\r\n/g, '\n')
  const lines = normalizedContent.split('\n')
  const dataMap: Map<string, FinancialIndicator> = new Map()
  
  // 查找所有表格
  const tableStarts: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.includes('┌───────────')) {
      tableStarts.push(i)
    }
  }
  
  // 解析每个表格
  for (const startIndex of tableStarts) {
    const tableData = parseSingleTableWithDates(lines, startIndex)
    
    // 合并相同指标的数据
    tableData.forEach(item => {
      if (dataMap.has(item.name)) {
        const existingItem = dataMap.get(item.name)!
        Object.keys(item.values).forEach(date => {
          if (item.values[date]) {
            existingItem.values[date] = item.values[date]!
          }
        })
      } else {
        dataMap.set(item.name, item)
      }
    })
  }
  
  return Array.from(dataMap.values())
}

// 解析单个表格（用于财务指标）
const parseSingleTableWithDates = (lines: string[], startIndex: number): FinancialIndicator[] => {
  const data: FinancialIndicator[] = []
  
  // 查找表头行
  let headerIndex = -1
  for (let i = startIndex; i < lines.length; i++) {
    if (lines[i]?.includes('├───────────')) {
      headerIndex = i - 1
      break
    }
  }
  
  if (headerIndex === -1) return data
  
  // 获取表头信息（日期等）
  const headers = parseTableRow(lines[headerIndex] || '')
  const dates = headers.slice(1) // 去掉第一列的"财务指标"
  
  // 解析数据行
  for (let i = headerIndex + 2; i < lines.length; i++) {
    const line = lines[i]
    if (line?.includes('└───────────')) break
    if (line?.includes('├───────────')) continue
    if (line?.includes('┌───────────')) break // 遇到下一个表格
    
    const cells = parseTableRow(line || '')
    if (cells.length > 1) {
      // 第一列是指标名称
      const name = cleanText(cells[0] || '')
      // 修复：移除对"审计意见"的过滤，保留审计意见信息
      if (name && !name.includes('财务指标') && !name.includes('指标')) {
        const values: Record<string, { value: number | string; unit?: string; change?: number }> = {}
        
        // 为每个日期创建数据
        dates.forEach((date, index) => {
          const cellIndex = index + 1 // 数据从第二列开始
          if (cells[cellIndex]) {
            const value = cleanText(cells[cellIndex] || '')
            // 对于审计意见，保留原始文本值
            if (value && value !== '-') {
              if (name.includes('审计意见')) {
                // 审计意见保持原始文本
                values[date] = {
                  value: value,
                  unit: '',
                  change: undefined
                }
              } else if (value !== '未经审计' && value !== '标准无保留意见') {
                // 其他指标按数值处理
                values[date] = {
                  value: parseValue(value),
                  unit: extractUnit(value),
                  change: calculateChange(cells, cellIndex)
                }
              }
            }
          }
        })
        
        if (Object.keys(values).length > 0) {
          data.push({
            name: name,
            values: values
          })
        }
      }
    }
  }
  
  return data
}

// 解析表格数据的辅助函数 - 用于报表摘要（不包含变化率）
const parseTableDataForSummary = (tableContent: string): FinancialItemDetail[] => {
  // 统一处理换行符，将\r\n转换为\n
  const normalizedContent = tableContent.replace(/\r\n/g, '\n')
  const lines = normalizedContent.split('\n')
  const dataMap: Map<string, FinancialItemDetail> = new Map()
  
  // 查找所有表格
  const tableStarts: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.includes('┌───────────')) {
      tableStarts.push(i)
    }
  }
  
  // 解析每个表格
  for (const startIndex of tableStarts) {
    const tableData = parseSingleTable(lines, startIndex)
    
    // 合并相同指标的数据
    tableData.forEach(item => {
      if (dataMap.has(item.name)) {
        const existingItem = dataMap.get(item.name)!
        Object.keys(item.values).forEach(date => {
          if (item.values[date]) {
            existingItem.values[date] = item.values[date]!
          }
        })
      } else {
        dataMap.set(item.name, item)
      }
    })
  }
  
  return Array.from(dataMap.values())
}

// 解析单个表格
const parseSingleTable = (lines: string[], startIndex: number): FinancialItemDetail[] => {
  const data: FinancialItemDetail[] = []
  
  // 查找表头行
  let headerIndex = -1
  for (let i = startIndex; i < lines.length; i++) {
    if (lines[i]?.includes('├───────────')) {
      headerIndex = i - 1
      break
    }
  }
  
  if (headerIndex === -1) return data
  
  // 获取表头信息（日期等）
  const headers = parseTableRow(lines[headerIndex] || '')
  const dates = headers.slice(1) // 去掉第一列的"指标"
  
  // 解析数据行
  for (let i = headerIndex + 2; i < lines.length; i++) {
    const line = lines[i]
    if (line?.includes('└───────────')) break
    if (line?.includes('├───────────')) continue
    if (line?.includes('┌───────────')) break // 遇到下一个表格
    
    const cells = parseTableRow(line || '')
    if (cells.length > 1) {
      // 第一列是指标名称
      const name = cleanText(cells[0] || '')
      if (name && !name.includes('指标') && !name.includes('单位') && name !== '-') {
        const values: Record<string, { value: number | string; unit?: string }> = {}
        
        // 为每个日期创建数据
        dates.forEach((date, index) => {
          const cellIndex = index + 1 // 数据从第二列开始
          if (cells[cellIndex]) {
            const value = cleanText(cells[cellIndex] || '')
            if (value && value !== '-') {
              values[date] = {
                value: parseValue(value),
                unit: extractUnit(value)
              }
            }
          }
        })
        
        if (Object.keys(values).length > 0) {
          data.push({
            name: name,
            values: values
          })
        }
      }
    }
  }
  
  return data
}

// 解析表格行的辅助函数
const parseTableRow = (row: string): string[] => {
  const cells: string[] = []
  let currentCell = ''
  let inCell = false
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i]
    
    if (char === '｜') {
      if (inCell) {
        cells.push(currentCell.trim())
        currentCell = ''
        inCell = false
      }
    } else {
      currentCell += char
      inCell = true
    }
  }
  
  if (inCell && currentCell.trim()) {
    cells.push(currentCell.trim())
  }
  
  return cells.filter(cell => cell.length > 0)
}

// 清理文本的辅助函数
const cleanText = (text: string): string => {
  if (!text) return ''
  return text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9.-]/g, '').trim()
}

// 解析数值的辅助函数
const parseValue = (value: string): number => {
  if (!value) return 0
  const cleaned = value.replace(/[^\d.-]/g, '')
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

// 提取单位的辅助函数
const extractUnit = (value: string): string => {
  if (!value) return ''
  if (value.includes('亿')) return '亿'
  if (value.includes('万')) return '万'
  if (value.includes('%')) return '%'
  if (value.includes('元')) return '元'
  return ''
}

// 计算变化率的辅助函数
const calculateChange = (cells: string[], currentIndex: number): number | undefined => {
  if (currentIndex <= 1) return undefined
  
  const currentValue = parseValue(cleanText(cells[currentIndex] || ''))
  const previousValue = parseValue(cleanText(cells[currentIndex - 1] || ''))
  
  if (previousValue === 0) return undefined
  
  const change = ((currentValue - previousValue) / Math.abs(previousValue)) * 100
  
  // 过滤异常大的变化率
  if (Math.abs(change) > 500) return undefined
  
  return change
}