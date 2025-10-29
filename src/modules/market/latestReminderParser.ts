/**
 * 最新提醒数据解析器
 * 解析API返回的"最新提醒"数据，转换为ComplexTable组件需要的格式
 */

export interface LatestReminderData {
  indicatorsTable?: {
    title?: string
    headers: string[]
    rows: any[]
  }
  metricsSummary?: string[]
  latestEvents?: {
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
  additionalTables?: Array<{
    title: string
    type: string
    headers: string[]
    rows: any[]
  }>
}

/**
 * 解析最新提醒数据
 * @param rawData API返回的原始数据
 * @returns 解析后的LatestReminderData格式
 */
export function parseLatestReminder(rawData: any): LatestReminderData | null {
  if (!rawData) return null

  try {
    const result: LatestReminderData = {}

    // 处理不同的数据格式
    // 1. 直接包含结构化数据
    if (rawData.indicatorsTable || rawData.indicators) {
      const indicators = rawData.indicatorsTable || rawData.indicators
      result.indicatorsTable = {
        title: indicators.title || '主要指标',
        headers: indicators.headers || [],
        rows: indicators.rows || []
      }
    }

    // 2. 处理表格数据（可能是数组格式）
    if (rawData.tableData && Array.isArray(rawData.tableData)) {
      result.indicatorsTable = {
        title: rawData.tableTitle || '主要指标',
        headers: rawData.tableHeaders || [],
        rows: rawData.tableData
      }
    }

    // 3. 处理指标数据（可能是对象格式）
    if (rawData.indicators && typeof rawData.indicators === 'object') {
      const indicators = rawData.indicators
      if (indicators.headers && indicators.rows) {
        result.indicatorsTable = {
          title: indicators.title || '主要指标',
          headers: indicators.headers,
          rows: indicators.rows
        }
      } else {
        // 转换为表格格式
        const headers = ['指标名称', '数值', '变化', '备注']
        const rows = Object.entries(indicators).map(([key, value]) => [
          key,
          value,
          '',
          ''
        ])
        result.indicatorsTable = {
          title: '主要指标',
          headers,
          rows
        }
      }
    }

    // 解析关键指标摘要
    if (rawData.metricsSummary || rawData.metrics) {
      result.metricsSummary = rawData.metricsSummary || rawData.metrics || []
    } else if (rawData.summary && typeof rawData.summary === 'string') {
      result.metricsSummary = [rawData.summary]
    } else if (rawData.summary && Array.isArray(rawData.summary)) {
      result.metricsSummary = rawData.summary
    }

    // 解析最新事项
    if (rawData.latestEvents || rawData.events) {
      const events = rawData.latestEvents || rawData.events
      result.latestEvents = {
        announcements: events.announcements || [],
        reports: events.reports || [],
        dividends: events.dividends || [],
        specials: events.specials || []
      }
    } else if (rawData.news && Array.isArray(rawData.news)) {
      // 处理新闻数据
      result.latestEvents = {
        announcements: rawData.news.filter((item: any) => item.type === 'announcement').map((item: any) => item.content),
        reports: rawData.news.filter((item: any) => item.type === 'report').map((item: any) => item.content),
        dividends: rawData.news.filter((item: any) => item.type === 'dividend').map((item: any) => item.content),
        specials: rawData.news.filter((item: any) => item.type === 'special').map((item: any) => item.content)
      }
    }

    // 解析附加表格
    if (rawData.additionalTables || rawData.tables) {
      result.additionalTables = (rawData.additionalTables || rawData.tables || []).map((table: any) => ({
        title: table.title || '附加信息',
        type: table.type || 'default',
        headers: table.headers || [],
        rows: table.rows || []
      }))
    } else if (rawData.extraData && Array.isArray(rawData.extraData)) {
      // 处理额外数据
      result.additionalTables = rawData.extraData.map((item: any, index: number) => ({
        title: item.title || `附加信息 ${index + 1}`,
        type: item.type || 'default',
        headers: item.headers || [],
        rows: item.rows || []
      }))
    }

    return result
  } catch (error) {
    return null
  }
}

/**
 * 从原始内容中提取最新提醒数据
 * 如果API返回的是原始文本内容，需要解析提取结构化数据
 * @param content 原始文本内容
 * @returns 解析后的LatestReminderData格式
 */
export function extractLatestReminderFromContent(content: string): LatestReminderData | null {
  if (!content) return null

  try {
    const result: LatestReminderData = {}

    // 提取主要指标表格
    const indicatorsMatch = content.match(/主要指标[：:]\s*([\s\S]*?)(?=关键指标|最新事项|$)/i)
    if (indicatorsMatch && indicatorsMatch[1]) {
      const indicatorsText = indicatorsMatch[1]
      const parsed = parseTableFromText(indicatorsText)
      if (parsed.headers.length > 0 && parsed.rows.length > 0) {
        result.indicatorsTable = {
          title: '主要指标',
          headers: parsed.headers,
          rows: parsed.rows
        }
      }
    }

    // 提取关键指标摘要
    const metricsMatch = content.match(/关键指标[：:]\s*([\s\S]*?)(?=最新事项|$)/i)
    if (metricsMatch && metricsMatch[1]) {
      const metricsText = metricsMatch[1]
      const metrics = metricsText.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
      if (metrics.length > 0) {
        result.metricsSummary = metrics
      }
    }

    // 提取最新事项
    const eventsMatch = content.match(/最新事项[：:]\s*([\s\S]*?)(?=附加信息|$)/i)
    if (eventsMatch && eventsMatch[1]) {
      const eventsText = eventsMatch[1]
      const events = parseEventsFromText(eventsText)
      if (Object.keys(events).length > 0) {
        result.latestEvents = events
      }
    }

    // 提取附加表格
    const additionalMatch = content.match(/附加信息[：:]\s*([\s\S]*?)$/i)
    if (additionalMatch && additionalMatch[1]) {
      const additionalText = additionalMatch[1]
      const tables = parseAdditionalTablesFromText(additionalText)
      if (tables.length > 0) {
        result.additionalTables = tables
      }
    }

    return result
  } catch (error) {
    return null
  }
}

/**
 * 从文本中解析表格数据
 * @param text 表格文本
 * @returns 解析后的表格数据
 */
function parseTableFromText(text: string): { headers: string[]; rows: any[][] } {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  if (lines.length === 0) return { headers: [], rows: [] }

  // 尝试解析表头
  const headerLine = lines[0]
  if (!headerLine) return { headers: [], rows: [] }
  const headers = headerLine.split(/\s+/).filter(h => h.length > 0)
  
  // 解析数据行
  const rows: any[][] = []
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    if (!line) continue
    const row = line.split(/\s+/).filter(cell => cell.length > 0)
    if (row.length > 0) {
      rows.push(row)
    }
  }

  return { headers, rows }
}

/**
 * 从文本中解析事件数据
 * @param text 事件文本
 * @returns 解析后的事件数据
 */
function parseEventsFromText(text: string): {
  announcements?: string[]
  reports?: string[]
  dividends?: string[]
  specials?: string[]
} {
  const events: any = {}

  // 解析公告
  const announcementsMatch = text.match(/公告[：:]\s*([\s\S]*?)(?=报道|分红|特别|$)/i)
  if (announcementsMatch && announcementsMatch[1]) {
    const announcements = announcementsMatch[1]
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    if (announcements.length > 0) {
      events.announcements = announcements
    }
  }

  // 解析报道
  const reportsMatch = text.match(/报道[：:]\s*([\s\S]*?)(?=分红|特别|$)/i)
  if (reportsMatch && reportsMatch[1]) {
    const reports = reportsMatch[1]
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    if (reports.length > 0) {
      events.reports = reports
    }
  }

  // 解析分红
  const dividendsMatch = text.match(/分红[：:]\s*([\s\S]*?)(?=特别|$)/i)
  if (dividendsMatch && dividendsMatch[1]) {
    const dividends = dividendsMatch[1]
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    if (dividends.length > 0) {
      events.dividends = dividends
    }
  }

  // 解析特别提醒
  const specialsMatch = text.match(/特别[：:]\s*([\s\S]*?)$/i)
  if (specialsMatch && specialsMatch[1]) {
    const specials = specialsMatch[1]
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    if (specials.length > 0) {
      events.specials = specials
    }
  }

  return events
}

/**
 * 从文本中解析附加表格数据
 * @param text 附加信息文本
 * @returns 解析后的附加表格数据
 */
function parseAdditionalTablesFromText(text: string): Array<{
  title: string
  type: string
  headers: string[]
  rows: any[][]
}> {
  const tables: Array<{
    title: string
    type: string
    headers: string[]
    rows: any[][]
  }> = []

  // 按表格分割文本
  const tableSections = text.split(/(?=表格|表\d+)/i)
  
  for (const section of tableSections) {
    if (section.trim().length === 0) continue

    const lines = section.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    if (lines.length < 2) continue

    // 提取表格标题
    const titleMatch = section.match(/(表格|表\d+)[：:]\s*(.+?)(?:\n|$)/i)
    const title = titleMatch && titleMatch[2] ? titleMatch[2].trim() : '附加信息'

    // 解析表格数据
    const parsed = parseTableFromText(section)
    if (parsed.headers.length > 0 && parsed.rows.length > 0) {
      tables.push({
        title,
        type: 'default',
        headers: parsed.headers,
        rows: parsed.rows
      })
    }
  }

  return tables
}

/**
 * 智能解析API返回的数据
 * 根据不同的数据格式自动选择解析策略
 * @param apiResponse API返回的完整响应
 * @returns 解析后的LatestReminderData格式
 */
export function smartParseLatestReminder(apiResponse: any): LatestReminderData | null {
  if (!apiResponse) return null

  try {
    // 1. 尝试解析结构化数据
    let result = parseLatestReminder(apiResponse)
    if (result && hasValidData(result)) {
      return result
    }

    // 2. 尝试从原始内容解析
    if (apiResponse.originalContent) {
      result = extractLatestReminderFromContent(apiResponse.originalContent)
      if (result && hasValidData(result)) {
        return result
      }
    }

    // 3. 尝试从content字段解析
    if (apiResponse.content) {
      result = extractLatestReminderFromContent(apiResponse.content)
      if (result && hasValidData(result)) {
        return result
      }
    }

    // 4. 尝试从text字段解析
    if (apiResponse.text) {
      result = extractLatestReminderFromContent(apiResponse.text)
      if (result && hasValidData(result)) {
        return result
      }
    }

    return null
  } catch (error) {
    return null
  }
}

/**
 * 检查解析结果是否包含有效数据
 * @param data 解析后的数据
 * @returns 是否包含有效数据
 */
function hasValidData(data: LatestReminderData): boolean {
  return !!(
    data.indicatorsTable ||
    (data.metricsSummary && data.metricsSummary.length > 0) ||
    (data.latestEvents && (
      (data.latestEvents.announcements && data.latestEvents.announcements.length > 0) ||
      (data.latestEvents.reports && data.latestEvents.reports.length > 0) ||
      (data.latestEvents.dividends && data.latestEvents.dividends.length > 0) ||
      (data.latestEvents.specials && data.latestEvents.specials.length > 0)
    )) ||
    (data.additionalTables && data.additionalTables.length > 0)
  )
}
