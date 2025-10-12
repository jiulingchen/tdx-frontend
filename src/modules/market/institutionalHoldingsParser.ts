import { parseInstitutionalHoldingsData } from './parsers/institutionalHoldingsParser'

export interface InstitutionalHoldingsData {
  headers?: string[]
  rows?: any[][]
  summary?: Array<{
    label: string
    value: string
    type?: 'positive' | 'negative' | 'neutral'
  }>
  trends?: Array<{
    period: string
    change: string
    details: string[]
  }>
  rawContent?: string
}

/**
 * 解析机构持股数据
 * @param content 原始文本内容
 * @returns 解析后的结构化数据
 */
export function parseInstitutionalHoldings(content: string): InstitutionalHoldingsData {
  try {
    // 如果内容是对象，先转换为字符串
    if (typeof content === 'object') {
      content = JSON.stringify(content, null, 2)
    }

    // 如果是模拟数据，直接返回预设数据
    if (content.includes('模拟数据') || content.includes('sample') || content.includes('机构数量(家)')) {
      // 如果包含实际的机构持股数据格式，则尝试解析
      if (content.includes('报告日期')) {
        return parseInstitutionalHoldingsText(content);
      }
      // 否则返回模拟数据
      return getMockData()
    }

    // 尝试解析文本格式的数据
    if (content.includes('报告日期') || content.includes('机构数量') || content.includes('机构持股明细')) {
      // 如果是机构持股明细格式，使用专门的解析器
      if (content.includes('机构持股明细')) {
        return parseInstitutionalHoldingsTable(content);
      }
      return parseInstitutionalHoldingsText(content);
    }

    return {
      headers: [],
      rows: [],
      summary: [],
      trends: [],
      rawContent: content
    }
  } catch (error) {
    return {
      headers: [],
      rows: [],
      summary: [],
      trends: [],
      rawContent: content
    }
  }
}

/**
 * 解析机构持股明细表格数据
 * @param content 原始文本内容
 * @returns 解析后的结构化数据
 */
function parseInstitutionalHoldingsTable(content: string): InstitutionalHoldingsData {
  try {
    // 使用导入的解析器
    const parsedData = parseInstitutionalHoldingsData(content)
    
    if (parsedData.periods.length === 0) {
      return { headers: [], rows: [], summary: [] }
    }
    
    // 获取最新时期的数据
    const latestPeriod = parsedData.latest || parsedData.periods[0]
    
    // 构建表头
    const headers = ['股东名称', '持股数(股)', '占流通股比(%)', '股东性质', '增减情况(股)']
    
    // 构建数据行
    const rows = latestPeriod.holdings.map(holding => [
      holding.name,
      holding.shares,
      holding.circulatingRatio,
      holding.type,
      holding.change
    ])
    
    // 构建摘要信息
    const summary = [
      {
        label: '机构数量',
        value: `${latestPeriod.holdings.length}家`,
        type: 'neutral' as const
      },
      {
        label: '截止日期',
        value: latestPeriod.endDate,
        type: 'neutral' as const
      }
    ]
    
    return {
      headers,
      rows,
      summary,
      rawContent: content
    }
  } catch (error) {
    console.error('解析机构持股明细表格失败:', error)
    return { headers: [], rows: [], summary: [] }
  }
}

/**
 * 解析文本格式的机构持股数据
 * @param content 原始文本内容
 * @returns 解析后的结构化数据
 */
function parseInstitutionalHoldingsText(content: string): InstitutionalHoldingsData {
  try {
    // 按行分割数据
    const lines = content.trim().split('\n').filter(line => line.trim() !== '')

    // 提取表头（报告日期行）
    const dateLine = lines.find(line => line.includes('报告日期'))
    if (!dateLine) return { headers: [], rows: [] }

    const headers = ['指标']
    const dateMatches = [...dateLine.matchAll(/\d{4}-\d{2}-\d{2}/g)]
    headers.push(...dateMatches.map(match => match[0]))

    // 提取数据行
    const rows: string[][] = []

    // 机构数量行
    const orgCountLine = lines.find(line => line.includes('机构数量'))
    if (orgCountLine) {
      const orgCounts = [...orgCountLine.matchAll(/(\d+)/g)]
      const row = ['机构数量(家)']
      row.push(...orgCounts.map(match => match[1]))
      rows.push(row)
    }

    // 累计持有行
    const totalHoldLine = lines.find(line => line.includes('累计持有'))
    if (totalHoldLine) {
      const holdings = [...totalHoldLine.matchAll(/(\d+\.?\d*亿|\d+\.?\d*万)/g)]
      const row = ['累计持有(股)']
      row.push(...holdings.map(match => match[1]))
      rows.push(row)
    }

    // 较上期变化行
    const changeLine = lines.find(line => line.includes('较上期变化'))
    if (changeLine) {
      const changes = [...changeLine.matchAll(/([+-]?\d+\.?\d*万)/g)]
      const row = ['较上期变化(股)']
      row.push(...changes.map(match => match[1]))
      rows.push(row)
    }

    // 累计持仓比例行
    const ratioLine = lines.find(line => line.includes('累计持仓比例'))
    if (ratioLine) {
      const ratios = [...ratioLine.matchAll(/(\d+\.?\d*%)/g)]
      const row = ['累计持仓比例']
      row.push(...ratios.map(match => match[1]))
      rows.push(row)
    }

    // 基金持股行
    const fundHoldLine = lines.find(line => line.includes('基金持股'))
    if (fundHoldLine) {
      const fundHoldings = [...fundHoldLine.matchAll(/(\d+\.?\d*万)/g)]
      const row = ['基金持股(股)']
      row.push(...fundHoldings.map(match => match[1]))
      rows.push(row)
    }

    // 基金持仓比例行
    const fundRatioLine = lines.find(line => line.includes('基金持仓比例'))
    if (fundRatioLine) {
      const fundRatios = [...fundRatioLine.matchAll(/(\d+\.?\d*%)/g)]
      const row = ['基金持仓比例']
      row.push(...fundRatios.map(match => match[1]))
      rows.push(row)
    }

    // 构建摘要信息
    const summary = buildSummary(rows)

    // 构建趋势信息
    const trends = buildTrends(headers, rows)

    return {
      headers,
      rows,
      summary,
      trends,
      rawContent: content
    }
  } catch (error) {
    return {
      headers: [],
      rows: [],
      summary: [],
      trends: [],
      rawContent: content
    }
  }
}

/**
 * 构建摘要信息
 * @param rows 数据行
 * @returns 摘要信息数组
 */
function buildSummary(rows: string[][]): InstitutionalHoldingsData['summary'] {
  const summary = []
  
  // 查找机构数量变化
  const orgRow = rows.find(row => row[0].includes('机构数量'))
  if (orgRow && orgRow.length >= 3) {
    const current = parseInt(orgRow[1])
    const previous = parseInt(orgRow[2])
    if (!isNaN(current) && !isNaN(previous)) {
      const diff = current - previous
      summary.push({
        label: '机构数量变化',
        value: diff >= 0 ? `+${diff}` : `${diff}`,
        type: diff > 0 ? 'positive' : diff < 0 ? 'negative' : 'neutral'
      })
    }
  }
  
  // 查找累计持仓比例
  const ratioRow = rows.find(row => row[0].includes('累计持仓比例'))
  if (ratioRow && ratioRow[1]) {
    summary.push({
      label: '最新持仓比例',
      value: ratioRow[1],
      type: 'neutral'
    })
  }
  
  // 查找较上期变化
  const changeRow = rows.find(row => row[0].includes('较上期变化'))
  if (changeRow && changeRow[1]) {
    const changeValue = changeRow[1]
    let type: 'positive' | 'negative' | 'neutral' = 'neutral'
    if (changeValue.startsWith('+')) {
      type = 'positive'
    } else if (changeValue.startsWith('-')) {
      type = 'negative'
    }
    summary.push({
      label: '较上期变化',
      value: changeValue,
      type
    })
  }
  
  return summary
}

/**
 * 构建趋势信息
 * @param headers 表头
 * @param rows 数据行
 * @returns 趋势信息数组
 */
function buildTrends(headers: string[], rows: string[][]): InstitutionalHoldingsData['trends'] {
  const trends = []
  
  if (headers.length >= 2) {
    const latestPeriod = headers[1]
    const details = []
    
    // 获取机构数量变化详情
    const orgRow = rows.find(row => row[0].includes('机构数量'))
    if (orgRow && orgRow.length >= 3) {
      const current = parseInt(orgRow[1])
      const previous = parseInt(orgRow[2])
      if (!isNaN(current) && !isNaN(previous)) {
        const diff = current - previous
        details.push(`机构数量${diff >= 0 ? '增加' : '减少'}${Math.abs(diff)}家`)
      }
    }
    
    // 获取持仓比例变化详情
    const ratioRow = rows.find(row => row[0].includes('累计持仓比例'))
    if (ratioRow && ratioRow.length >= 3) {
      const current = parseFloat(ratioRow[1].replace('%', ''))
      const previous = parseFloat(ratioRow[2].replace('%', ''))
      if (!isNaN(current) && !isNaN(previous)) {
        const diff = current - previous
        details.push(`持仓比例${diff >= 0 ? '上升' : '下降'}${Math.abs(diff).toFixed(2)}%`)
      }
    }
    
    // 获取较上期变化详情
    const changeRow = rows.find(row => row[0].includes('较上期变化'))
    if (changeRow && changeRow[1]) {
      details.push(`持股数量${changeRow[1].includes('-') ? '减少' : '增加'}${changeRow[1].replace(/^[+-]/, '')}`)
    }
    
    trends.push({
      period: latestPeriod,
      change: details.some(d => d.includes('增加') || d.includes('上升')) ? '增加' : '减少',
      details
    })
  }
  
  return trends
}

/**
 * 获取模拟数据
 * @returns 模拟的机构持股数据
 */
function getMockData(): InstitutionalHoldingsData {
  return {
    headers: ['指标', '2025-06-30', '2025-03-31', '2024-12-31', '2024-09-30', '2024-06-30', '2024-03-31'],
    rows: [
      ['机构数量(家)', '1670', '1199', '1680', '1247', '1900', '1525'],
      ['累计持有(股)', '9.4747亿', '9.5294亿', '9.5972亿', '9.6737亿', '9.5626亿', '9.6513亿'],
      ['较上期变化(股)', '-547.0389万', '-677.5206万', '-764.9209万', '+1110.2682万', '-886.8924万', '-835.8592万'],
      ['累计持仓比例', '75.42%', '75.86%', '76.40%', '77.01%', '76.12%', '76.83%'],
      ['基金持股(股)', '9211.1693万', '9065.0256万', '9417.6755万', '9256.9152万', '8464.4055万', '8685.659万'],
      ['基金持仓比例', '7.33%', '7.22%', '7.50%', '7.37%', '6.74%', '6.91%']
    ],
    summary: [
      {
        label: '机构数量变化',
        value: '+471',
        type: 'positive'
      },
      {
        label: '最新持仓比例',
        value: '75.42%',
        type: 'neutral'
      },
      {
        label: '较上期变化',
        value: '-547.0389万',
        type: 'negative'
      }
    ],
    trends: [
      {
        period: '2025-06-30',
        change: '减少',
        details: [
          '机构数量增加471家',
          '持仓比例下降0.44%',
          '持股数量减少547.0389万'
        ]
      }
    ],
    rawContent: `报告日期                  2025-06-30    2025-03-31    2024-12-31    2024-09-30    2024-06-30    2024-03-31

机构数量(家)                    1670          1199          1680          1247          1900          1525

累计持有(股)                9.4747亿      9.5294亿      9.5972亿      9.6737亿      9.5626亿      9.6513亿

较上期变化(股)           -547.0389万   -677.5206万   -764.9209万   +1110.2682万   -886.8924万   -835.8592万

累计持仓比例                  75.42%        75.86%        76.40%        77.01%        76.12%        76.83%

基金持股(股)             9211.1693万   9065.0256万   9417.6755万   9256.9152万   8464.4055万    8685.659万

基金持仓比例                   7.33%         7.22%         7.50%         7.37%         6.74%         6.91%

注：以上数据取自基金持股和公司十大流通股东，季度数据未包含基金持股明细最近一期数据可能因为基金投资组合或公司定期报告未披露完毕，导致汇总数据不够完整。`
  }
}