import { measurePerformance } from '../../utils/performanceUtils'

// 解析缓存
const parseCache = new Map<string, any>()
const PARSE_CACHE_DURATION = 2 * 60 * 1000 // 2分钟解析缓存

// 预编译正则表达式
const REGEX_PATTERNS = {
  marginTradingSection: /【1\.融资融券】/g,
  fundFlowSection: /【2\.资金流向】/g,
  priceChangeSection: /【3\.涨跌幅异动】/g,
  blockTradeSection: /【4\.大宗交易】/g,
  tableRow: /^[｜\s]*([^｜\s]+)[｜\s]*([^｜\s]+)[｜\s]*([^｜\s]+)[｜\s]*([^｜\s]+)[｜\s]*([^｜\s]+)[｜\s]*$/,
  summaryBlock: /┌[─┬]+┐[\s\S]*?└[─┴]+┘/g,
  // 新增：匹配融资融券表格
  marginTradingTable: /┌───────┬─────────┬─────────┬──────────┬─────────┬──────────┐([\s\S]*?)└───────┴─────────┴─────────┴──────────┴─────────┴──────────┘/,
  // 新增：匹配资金流向表格
  fundFlowTable: /┌───────┬────────────────┬────────────────┬─────────────────┐([\s\S]*?)└───────┴─────────┴──────┴─────────┴──────┴──────────┴──────┘/,
  // 新增：匹配大宗交易表格
  blockTradeTable: /┌─────┬─────┬─────┬──────┬────┬──────────────┬──────────────┐([\s\S]*?)└─────┴─────┴─────┴──────┴────┴──────────────┴──────────────┘/,
}

// 融资融券数据接口
export interface MarginTradingData {
  // 融资融券记录
  records: {
    date: string
    marginBalance: string
    marginBuyAmount: string
    shortBalance: string
    shortSellAmount: string
    totalBalance: string
  }[]
}

// 资金流向数据接口
export interface FundFlowData {
  // 资金流向记录
  records: {
    date: string
    mainNetAmount: string
    mainNetRatio: string
    superLargeNetAmount: string
    superLargeNetRatio: string
    largeNetAmount: string
    largeNetRatio: string
  }[]
}

// 涨跌幅异动数据接口
export interface PriceChangeData {
  // 涨跌幅异动记录
  priceChanges: {
    date: string
    changeRatio: string
    changeAmount: string
    volume: string
    turnover: string
    reason: string
  }[]
  
  // 连续涨跌停
  consecutiveLimitUpDown: {
    date: string
    consecutiveDays: string
    limitType: string
    volume: string
    turnover: string
  }[]
  
  // 买入排名
  buyRankings: {
    brokerName: string
    buyAmount: string
    sellAmount: string
    netAmount: string
  }[]
  
  // 卖出排名
  sellRankings: {
    brokerName: string
    buyAmount: string
    sellAmount: string
    netAmount: string
  }[]
}

// 大宗交易数据接口
export interface BlockTradeData {
  // 大宗交易记录
  blockTrades: {
    date: string
    price: string
    volume: string
    amount: string
    buyer: string
    seller: string
    discountRatio: string
  }[]
  
  // 大宗交易统计
  blockTradeStats: {
    date: string
    totalVolume: string
    totalAmount: string
    avgPrice: string
    avgDiscountRatio: string
  }[]
}

// 完整的龙虎榜单数据接口
export interface DragonTigerListData {
  marginTradingData: MarginTradingData
  fundFlowData: FundFlowData
  priceChangeData: PriceChangeData
  blockTradeData: BlockTradeData
}

/**
 * 解析龙虎榜单内容
 * @param content 原始内容字符串
 * @returns 解析后的结构化数据
 */
export const parseDragonTigerList = measurePerformance((content: string): DragonTigerListData | null => {
  if (!content) {
    return null
  }

  // 检查解析缓存
  const contentHash = hashString(content)
  const cached = parseCache.get(contentHash)
  if (cached && Date.now() - cached.timestamp < PARSE_CACHE_DURATION) {
    return cached.data
  }

  try {
    const marginTradingData = parseMarginTradingData(content)
    const fundFlowData = parseFundFlowData(content)
    const priceChangeData = parsePriceChangeData(content)
    const blockTradeData = parseBlockTradeData(content)

    const result = {
      marginTradingData,
      fundFlowData,
      priceChangeData,
      blockTradeData
    }
    
    // 缓存解析结果
    parseCache.set(contentHash, {
      data: result,
      timestamp: Date.now()
    })
    
    return result
  } catch (error) {
    return null
  }
}, 'parseDragonTigerList')

// 简单的字符串哈希函数
function hashString(str: string): string {
  let hash = 0
  if (str.length === 0) return hash.toString()
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return hash.toString()
}

/**
 * 解析融资融券数据
 */
function parseMarginTradingData(content: string): MarginTradingData {
  const marginTradingData: MarginTradingData = {
    records: []
  }

  // 匹配融资融券部分
  const marginMatches = [...content.matchAll(REGEX_PATTERNS.marginTradingSection)]
  const fundFlowMatches = [...content.matchAll(REGEX_PATTERNS.fundFlowSection)]
  
  if (marginMatches.length > 0 && fundFlowMatches.length > 0) {
    const marginIndex = marginMatches[marginMatches.length - 1]?.index ?? -1
    const fundFlowIndex = fundFlowMatches[fundFlowMatches.length - 1]?.index ?? -1
    const marginSection = content.substring(marginIndex, fundFlowIndex)
    
    // 解析真实数据 - 使用新的表格格式
    const marginTableMatch = marginSection.match(REGEX_PATTERNS.marginTradingTable)
    if (marginTableMatch && marginTableMatch[1]) {
      const tableContent = marginTableMatch[1]
      const rows = tableContent.split('\n').filter(line => line.includes('｜'))
      
      for (const row of rows) {
        const cells = row.split('｜').map(cell => cell.trim()).filter(cell => cell)
        if (cells.length >= 6 && !cells[0].includes('交易日期') && !cells[0].includes('─')) {
          // 根据实际API数据格式解析 - 统一表格
          marginTradingData.records.push({
            date: cells[0] || '',
            marginBalance: cells[1] || '',
            marginBuyAmount: cells[2] || '',
            shortBalance: cells[3] || '',
            shortSellAmount: cells[4] || '',
            totalBalance: cells[5] || ''
          })
        }
      }
    }
  }

  return marginTradingData
}

/**
 * 解析资金流向数据
 */
function parseFundFlowData(content: string): FundFlowData {
  const fundFlowData: FundFlowData = {
    records: []
  }

  // 匹配资金流向部分
  const fundFlowMatches = [...content.matchAll(REGEX_PATTERNS.fundFlowSection)]
  const priceChangeMatches = [...content.matchAll(REGEX_PATTERNS.priceChangeSection)]
  
  if (fundFlowMatches.length > 0 && priceChangeMatches.length > 0) {
    const fundFlowIndex = fundFlowMatches[fundFlowMatches.length - 1]?.index ?? -1
    const priceChangeIndex = priceChangeMatches[priceChangeMatches.length - 1]?.index ?? -1
    const fundFlowSection = content.substring(fundFlowIndex, priceChangeIndex)
    
    // 解析真实数据 - 使用新的表格格式
    const fundFlowTableMatch = fundFlowSection.match(REGEX_PATTERNS.fundFlowTable)
    if (fundFlowTableMatch && fundFlowTableMatch[1]) {
      const tableContent = fundFlowTableMatch[1]
      const rows = tableContent.split('\n').filter(line => line.includes('｜'))
      
      for (const row of rows) {
        const cells = row.split('｜').map(cell => cell.trim()).filter(cell => cell)
        if (cells.length >= 7 && !cells[0].includes('日期') && !cells[0].includes('─')) {
          // 根据实际API数据格式解析 - 统一表格
          fundFlowData.records.push({
            date: cells[0] || '',
            mainNetAmount: cells[1] || '',
            mainNetRatio: cells[2] || '',
            superLargeNetAmount: cells[3] || '',
            superLargeNetRatio: cells[4] || '',
            largeNetAmount: cells[5] || '',
            largeNetRatio: cells[6] || ''
          })
        }
      }
    }
  }

  return fundFlowData
}

/**
 * 解析涨跌幅异动数据
 */
function parsePriceChangeData(content: string): PriceChangeData {
  const priceChangeData: PriceChangeData = {
    priceChanges: [],
    consecutiveLimitUpDown: [],
    buyRankings: [],
    sellRankings: []
  }

  // 匹配涨跌幅异动部分
  const priceChangeMatches = [...content.matchAll(REGEX_PATTERNS.priceChangeSection)]
  const blockTradeMatches = [...content.matchAll(REGEX_PATTERNS.blockTradeSection)]
  
  if (priceChangeMatches.length > 0) {
    const priceChangeIndex = priceChangeMatches[priceChangeMatches.length - 1]?.index ?? -1
    const blockTradeMatches = [...content.matchAll(REGEX_PATTERNS.blockTradeSection)]
    const blockTradeIndex = blockTradeMatches.length > 0 ? blockTradeMatches[blockTradeMatches.length - 1]?.index ?? -1 : content.length
    const priceChangeSection = content.substring(priceChangeIndex, blockTradeIndex)
    
    // 解析基本信息
    const basicInfoMatch = priceChangeSection.match(/【交易日期】(\d{4}-\d{2}-\d{2})\s+日涨幅偏离值达7%,偏离值:([\d.]+)%\s+成交量:([\d.]+)亿股\s+成交金额:([\d.]+)亿元/)
    if (basicInfoMatch) {
      priceChangeData.priceChanges.push({
        date: basicInfoMatch[1] || '',
        changeRatio: basicInfoMatch[2] + '%' || '',
        changeAmount: '',
        volume: basicInfoMatch[3] + '亿股' || '',
        turnover: basicInfoMatch[4] + '亿元' || '',
        reason: '日涨幅偏离值达7%'
      })
    }
    
    // 解析买入排名数据 - 使用更简单的方法
    const lines = priceChangeSection.split('\n')
    let inBuyRanking = false
    let inSellRanking = false
    
    for (const line of lines) {
      if (line.includes('买入金额排名前5名营业部')) {
        inBuyRanking = true
        inSellRanking = false
        continue
      }
      if (line.includes('卖出金额排名前5名营业部')) {
        inBuyRanking = false
        inSellRanking = true
        continue
      }
      
      if (line.includes('｜') && !line.includes('营业部名称') && !line.includes('─')) {
        const cells = line.split('｜').map(cell => cell.trim()).filter(cell => cell)
        if (cells.length >= 4) {
          if (inBuyRanking) {
            priceChangeData.buyRankings.push({
              brokerName: cells[0] || '',
              buyAmount: cells[1] || '',
              sellAmount: cells[2] || '',
              netAmount: cells[3] || ''
            })
          } else if (inSellRanking) {
            priceChangeData.sellRankings.push({
              brokerName: cells[0] || '',
              buyAmount: cells[1] || '',
              sellAmount: cells[2] || '',
              netAmount: cells[3] || ''
            })
          }
        }
      }
    }
  }

  return priceChangeData
}

/**
 * 清理单元格数据中的空格和换行符
 */
function cleanCellData(data: string): string {
  if (!data) return ''
  
  return data
    .replace(/[\r\n\t]+/g, ' ')  // 替换换行符、回车符、制表符为空格
    .replace(/\s+/g, ' ')        // 合并多个空格为单个空格
    .replace(/^\s+|\s+$/g, '')   // 去除首尾空格
    .replace(/\s*股份有限公司\s*/g, '股份有限公司')
    .replace(/\s*有限公司\s*/g, '有限公司')
    .replace(/\s*证券营业部\s*/g, '证券营业部')
    .replace(/\s*分公司\s*/g, '分公司')
    .replace(/\s*营业部\s*/g, '营业部')
    .replace(/\s*证券\s*/g, '证券')
    .replace(/\s+/g, ' ')        // 再次合并多余空格
    .trim()
}

/**
 * 处理完整的数据行
 */
function processCompleteRow(row: string, blockTradeData: BlockTradeData): void {
  const cells = row.split('｜').map(cell => cell.trim()).filter(cell => cell)
  
  // 检查是否是有效的数据行（至少7列且第一列是日期格式）
  if (cells.length >= 7 && /^\d{4}-\d{2}-\d{2}/.test(cells[0])) {
    // 全面清理换行符和特殊字符
    blockTradeData.blockTrades.push({
      date: cells[0] || '',
      price: cells[1] || '',
      volume: cells[2] || '',
      amount: cells[3] || '',
      buyer: (cells[5] || '').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim(),
      seller: (cells[6] || '').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim(),
      discountRatio: cells[4] || ''
    })
  }
}

/**
 * 解析大宗交易数据
 */
function parseBlockTradeData(content: string): BlockTradeData {
  const blockTradeData: BlockTradeData = {
    blockTrades: [],
    blockTradeStats: []
  }

  // 匹配大宗交易部分
  const blockTradeMatches = [...content.matchAll(REGEX_PATTERNS.blockTradeSection)]
  
  if (blockTradeMatches.length > 0) {
    const blockTradeIndex = blockTradeMatches[blockTradeMatches.length - 1]?.index ?? -1
    const blockTradeSection = content.substring(blockTradeIndex)
    
    // 使用专门处理两行为一行数据的解析方法
    const lines = blockTradeSection.split('\n')
    let inTable = false
    let headerFound = false
    let currentRecord: any = null
    let buyerParts: string[] = []
    let sellerParts: string[] = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const trimmedLine = line.trim()
      
      // 检查是否包含表格头部
      if (trimmedLine.includes('交易日期') && trimmedLine.includes('｜')) {
        headerFound = true
        inTable = true
        currentRecord = null
        buyerParts = []
        sellerParts = []
        continue
      }
      
      // 如果找到表格头部，开始解析数据行
      if (inTable && headerFound) {
        // 跳过分隔线
        if (trimmedLine.includes('─') || trimmedLine.includes('┌') || trimmedLine.includes('└')) {
          continue
        }
        
        // 如果行包含｜，说明是表格行
        if (trimmedLine.includes('｜')) {
          // 检查这行是否是完整的数据行（包含日期格式）
          if (/｜\d{4}-\d{2}-\d{2}｜/.test(trimmedLine)) {
            // 如果之前有记录，先保存它
            if (currentRecord) {
              // 合并买方和卖方信息
              currentRecord.buyer = buyerParts.join(' ').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim()
              currentRecord.seller = sellerParts.join(' ').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim()
              blockTradeData.blockTrades.push(currentRecord)
            }
            
            // 开始新记录
            const cells = trimmedLine.split('｜').map(cell => cell.trim()).filter(cell => cell)
            
            if (cells.length >= 6) {
              currentRecord = {
                date: cells[0] || '',
                price: cells[1] || '',
                volume: cells[2] || '',
                amount: cells[3] || '',
                discountRatio: cells[4] || '',
                buyer: '',
                seller: ''
              }
              
              // 初始化买方和卖方信息 - 仔细清理空格和换行符
              buyerParts = [cleanCellData(cells[5] || '')]
              sellerParts = [cleanCellData(cells[6] || '')]
            }
          } else if (trimmedLine.includes('｜') && currentRecord) {
            // 这是第二行，包含买方和卖方营业部的剩余部分
            const cells = trimmedLine.split('｜').map(cell => cell.trim()).filter(cell => cell)
            
            if (cells.length >= 2) {
              // 添加买方信息（如果第一行不完整）
              if (cells[0]) {
                buyerParts.push(cleanCellData(cells[0]))
              }
              // 添加卖方信息
              if (cells[1]) {
                sellerParts.push(cleanCellData(cells[1]))
              }
            }
          }
        } else if (trimmedLine && currentRecord) {
          // 如果当前行不为空且当前记录不为空，可能是换行继续
          // 根据上下文判断是买方还是卖方信息
          if (sellerParts.length === 0) {
            buyerParts.push(cleanCellData(trimmedLine))
          } else {
            sellerParts.push(cleanCellData(trimmedLine))
          }
        }
      }
      
      // 如果遇到下一个章节，停止解析
      if (trimmedLine.includes('【') && !trimmedLine.includes('大宗交易')) {
        break
      }
    }
    
    // 处理最后的记录
    if (currentRecord) {
      // 合并买方和卖方信息
      currentRecord.buyer = buyerParts.join(' ').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim()
      currentRecord.seller = sellerParts.join(' ').replace(/[\r\n\t\s]+/g, ' ').replace(/\s+/g, ' ').trim()
      blockTradeData.blockTrades.push(currentRecord)
    }
  }

  return blockTradeData
}

/**
 * 智能解析API返回的龙虎榜单数据
 * @param apiResponse API返回的完整响应
 * @returns 解析后的DragonTigerListData格式
 */
export function smartParseDragonTigerList(apiResponse: any): DragonTigerListData | null {
  if (!apiResponse) return null

  try {
    // 1. 尝试从items数组中获取content
    if (apiResponse.items && apiResponse.items.length > 0) {
      const item = apiResponse.items[0]
      if (item.content) {
        return parseDragonTigerList(item.content)
      }
    }

    // 2. 尝试从data数组中获取content
    if (apiResponse.data && apiResponse.data.length > 0) {
      const item = apiResponse.data[0]
      if (item.content) {
        return parseDragonTigerList(item.content)
      }
    }

    // 3. 尝试直接从content字段解析
    if (apiResponse.content) {
      return parseDragonTigerList(apiResponse.content)
    }

    // 4. 尝试从text字段解析
    if (apiResponse.text) {
      return parseDragonTigerList(apiResponse.text)
    }

    return null
  } catch (error) {
    return null
  }
}
