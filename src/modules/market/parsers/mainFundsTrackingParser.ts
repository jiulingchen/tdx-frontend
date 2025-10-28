/**
 * 主力追踪数据解析器
 */
import type { 
  MainFundsTrackingData,
  MainFundsFlowData,
  InstitutionalHoldingsData,
  MainFundsDistributionData
} from '../types/mainFundsTrackingTypes'
import { parseInstitutionalHoldingsData } from './institutionalHoldingsParser'

// 缓存解析结果
const parseCache = new Map<string, MainFundsTrackingData & { 
  timestamp: number;
  accessCount: number;
  lastAccess: number;
}>()
const CACHE_MAX_SIZE = 200 // 增加缓存大小
const CACHE_TTL = 15 * 60 * 1000 // 延长到15分钟
const ACCESS_THRESHOLD = 1 // 降低访问阈值

// 清理过期缓存
function cleanExpiredCache() {
  const now = Date.now()
  const entriesToDelete: string[] = []
  
  for (const [key, value] of parseCache.entries()) {
    const age = now - value.timestamp
    const lastAccessAge = now - value.lastAccess
    
    const shouldDelete = 
      (value.accessCount < ACCESS_THRESHOLD && age > CACHE_TTL) ||
      (value.accessCount >= ACCESS_THRESHOLD && age > CACHE_TTL * 2) ||
      (lastAccessAge > CACHE_TTL * 3)
    
    if (shouldDelete) {
      entriesToDelete.push(key)
    }
  }
  
  entriesToDelete.forEach(key => parseCache.delete(key))
  
  if (parseCache.size > CACHE_MAX_SIZE) {
    const entries = Array.from(parseCache.entries())
    entries.sort((a, b) => {
      const scoreA = a[1].accessCount * 1000 - (now - a[1].lastAccess)
      const scoreB = b[1].accessCount * 1000 - (now - b[1].lastAccess)
      return scoreA - scoreB
    })
    const toDelete = entries.slice(0, parseCache.size - CACHE_MAX_SIZE)
    toDelete.forEach(([key]) => parseCache.delete(key))
  }
}

// 生成内容哈希
function generateContentHash(content: string): string {
  let hash = 0
  if (content.length === 0) return hash.toString()
  
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString()
}

/**
 * 解析主力资金流向数据
 */
function parseMainFundsFlow(content: string): MainFundsFlowData | null {
  if (!content) return null

  try {
    // 解析主力净流入数据
    const netInflowMatch = content.match(/主力净流入[：:]\s*([+-]?[\d,]+\.?\d*)\s*([+-]?[\d,]+\.?\d*%?)/)
    const buySellMatch = content.match(/主力买入[：:]\s*([+-]?[\d,]+\.?\d*)\s*主力卖出[：:]\s*([+-]?[\d,]+\.?\d*)/)
    const positionChangeMatch = content.match(/持仓变化[：:]\s*([+-]?[\d,]+\.?\d*)\s*([+-]?[\d,]+\.?\d*%?)/)

    return {
      netInflow: {
        amount: netInflowMatch?.[1] || '0',
        ratio: netInflowMatch?.[2] || '0%',
        trend: netInflowMatch?.[1]?.startsWith('+') ? '净流入' : '净流出'
      },
      buySellData: {
        buyAmount: buySellMatch?.[1] || '0',
        sellAmount: buySellMatch?.[2] || '0',
        buyRatio: '0%',
        sellRatio: '0%'
      },
      positionChange: {
        changeAmount: positionChangeMatch?.[1] || '0',
        changeRatio: positionChangeMatch?.[2] || '0%',
        direction: positionChangeMatch?.[1]?.startsWith('+') ? '增持' : '减持'
      }
    }
  } catch (error) {
    console.error('解析主力资金流向数据失败:', error)
    return null
  }
}

/**
 * 解析机构持股数据
 */
function parseInstitutionalHoldings(content: string): InstitutionalHoldingsData | null {
  if (!content) return null

  try {
    
    const institutions: Array<{
      name: string
      shares: string
      ratio: string
      change: string
      changeRatio: string
      marketValue: string
    }> = []

    // 解析机构持股汇总表格数据
    const summaryMatch = content.match(/【1\.机构持股汇总】([\s\S]*?)(?=注：|$)/)
    let summaryData = null
    if (summaryMatch && summaryMatch[1]) {
      summaryData = parseInstitutionalSummaryTable(summaryMatch[1])
    }

    // 解析机构持股明细（原有逻辑）
    let institutionMatches = content.match(/【4\.机构持股明细】\([^)]*\)([\s\S]*?)(?=【|$)/)
    
    // 如果没有匹配到，尝试更宽松的匹配
    if (!institutionMatches) {
      institutionMatches = content.match(/【4\.机构持股明细】([\s\S]*?)(?=【|$)/)
    }
    
    // 如果还是没有匹配到，尝试匹配到文件结尾
    if (!institutionMatches) {
      institutionMatches = content.match(/【4\.机构持股明细】\([^)]*\)([\s\S]*)/)
    }
    
    // 最后尝试：匹配到文件结尾（不带括号）
    if (!institutionMatches) {
      institutionMatches = content.match(/【4\.机构持股明细】([\s\S]*)/)
    }
    
    if (institutionMatches && institutionMatches[1]) {
      const institutionContent = institutionMatches[1]
      
      // 如果是表格格式的数据，使用新的解析器
      if (institutionContent.includes('截止日期') && institutionContent.includes('┌')) {
        try {
          const parsedData = parseInstitutionalHoldingsData(institutionContent)
          
          if (parsedData.periods.length > 0) {
            const latestPeriod = parsedData.latest || parsedData.periods[0]
            
            if (latestPeriod) {
              // 转换为机构持股格式
              const institutions = latestPeriod.holdings.map(holding => ({
                name: holding.name,
                shares: holding.shares,
                ratio: holding.circulatingRatio,
                change: holding.change,
                changeRatio: '', // 可以后续计算
                marketValue: '' // 可以后续计算
              }))
              
              const result = {
                institutions,
                totalInstitutionalRatio: '', // 可以后续计算
                institutionalTrend: '', // 可以后续计算
                summaryData: {
                  headers: ['股东名称', '持股数(股)', '占流通股比(%)', '股东性质', '增减情况(股)'],
                  rows: latestPeriod.holdings.map(holding => [
                    holding.name,
                    holding.shares,
                    holding.circulatingRatio,
                    holding.type,
                    holding.change
                  ])
                }
              }
              return result
            }
          }
        } catch (error) {
          console.error('解析机构持股明细表格失败:', error)
        }
      }
      
      // 原有的文本解析逻辑
      const lines = institutionContent.split('\n').filter(line => line.trim())
      
      for (const line of lines) {
        const match = line.match(/([^\s]+)\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*%?)\s+([+-]?[\d,]+\.?\d*)\s+([+-]?[\d,]+\.?\d*%?)\s+([\d,]+\.?\d*)/)
        if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6]) {
          institutions.push({
            name: match[1],
            shares: match[2],
            ratio: match[3],
            change: match[4],
            changeRatio: match[5],
            marketValue: match[6]
          })
        }
      }
    }

    // 解析机构总持股比例
    const totalRatioMatch = content.match(/机构总持股比例[：:]\s*([\d,]+\.?\d*%?)/)
    const trendMatch = content.match(/机构持仓趋势[：:]\s*([^【\n]+)/)

    // 如果有机构持股明细数据，优先返回明细数据
    if (institutions.length > 0) {
      return {
        institutions,
        totalInstitutionalRatio: totalRatioMatch?.[1] || '0%',
        institutionalTrend: trendMatch?.[1]?.trim() || '未知',
        summaryData: summaryData as any // 同时包含汇总数据
      }
    }

    // 如果没有明细数据但有汇总数据，返回汇总数据
    if (summaryData) {
      return {
        institutions: [],
        totalInstitutionalRatio: (summaryData as any).latestRatio || '0%',
        institutionalTrend: (summaryData as any).latestChange ? ((summaryData as any).latestChange.startsWith('+') ? '增持' : (summaryData as any).latestChange.startsWith('-') ? '减持' : '持平') : '未知',
        summaryData: summaryData as any
      }
    }

    // 都没有则返回空数据
    return {
      institutions: [],
      totalInstitutionalRatio: '0%',
      institutionalTrend: '未知'
    }
  } catch (error) {
    console.error('解析机构持股数据失败:', error)
    return null
  }
}

/**
 * 解析机构持股汇总表格数据
 */
function parseInstitutionalSummaryTable(tableContent: string): any | null {
  try {
    // 清理数据，移除制表符和特殊字符，但保留换行符用于行解析
    const cleanContent = tableContent.replace(/[\r\t]/g, ' ').replace(/\s+/g, ' ')
    
    // 提取日期行 - 支持新的格式
    const dateMatch = cleanContent.match(/报告日期.*?(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2})/)
    if (!dateMatch) {
      return null
    }
    
    const dates = [dateMatch[1], dateMatch[2], dateMatch[3], dateMatch[4], dateMatch[5], dateMatch[6]]
    
    // 提取机构数量 - 支持"更新中"标记
    const institutionCountMatch = cleanContent.match(/机构数量\(家\).*?(\d+(?:\(更新中\))?).*?(\d+).*?(\d+).*?(\d+).*?(\d+).*?(\d+)/)
    const institutionCounts = institutionCountMatch ? 
      [institutionCountMatch[1], institutionCountMatch[2], institutionCountMatch[3], institutionCountMatch[4], institutionCountMatch[5], institutionCountMatch[6]] : 
      []
    
    // 提取累计持有 - 支持万、亿单位和"未完"标记
    const totalHoldingMatch = cleanContent.match(/累计持有\(股\).*?([\d.]+(?:万|亿)?(?:\|未完\|)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?)/)
    const totalHoldings = totalHoldingMatch ? 
      [totalHoldingMatch[1], totalHoldingMatch[2], totalHoldingMatch[3], totalHoldingMatch[4], totalHoldingMatch[5], totalHoldingMatch[6]] : 
      []
    
    // 提取较上期变化 - 支持万、亿单位和"未完"标记
    const changeMatch = cleanContent.match(/较上期变化\(股\).*?([+-]?[\d.]+(?:万|亿)?(?:\|未完\|)?).*?([+-]?[\d.]+(?:万|亿)?).*?([+-]?[\d.]+(?:万|亿)?).*?([+-]?[\d.]+(?:万|亿)?).*?([+-]?[\d.]+(?:万|亿)?).*?([+-]?[\d.]+(?:万|亿)?)/)
    const changes = changeMatch ? 
      [changeMatch[1], changeMatch[2], changeMatch[3], changeMatch[4], changeMatch[5], changeMatch[6]] : 
      []
    
    // 提取累计持仓比例 - 支持"未完"标记
    const ratioMatch = cleanContent.match(/累计持仓比例.*?([\d.]+%(?:\|未完\|)?).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%)/)
    const ratios = ratioMatch ? 
      [ratioMatch[1], ratioMatch[2], ratioMatch[3], ratioMatch[4], ratioMatch[5], ratioMatch[6]] : 
      []
    
    // 提取基金持股 - 支持"未完"标记和亿、万单位
    const fundHoldingMatch = cleanContent.match(/基金持股\(股\).*?([\d.]+(?:万|亿)?(?:\|未完\|)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?).*?([\d.]+(?:万|亿)?)/)
    const fundHoldings = fundHoldingMatch ? 
      [fundHoldingMatch[1], fundHoldingMatch[2], fundHoldingMatch[3], fundHoldingMatch[4], fundHoldingMatch[5], fundHoldingMatch[6]] : 
      []
    
    // 提取基金持仓比例 - 支持"未完"标记和百分比
    const fundRatioMatch = cleanContent.match(/基金持仓比例.*?([\d.]+%(?:\|未完\|)?).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%).*?([\d.]+%)/)
    const fundRatios = fundRatioMatch ? 
      [fundRatioMatch[1], fundRatioMatch[2], fundRatioMatch[3], fundRatioMatch[4], fundRatioMatch[5], fundRatioMatch[6]] : 
      []
    
    // 构建汇总数据
    const summaryData = {
      dates,
      institutionCounts,
      totalHoldings,
      changes,
      ratios,
      fundHoldings,
      fundRatios,
      latestInstitutionCount: institutionCounts[0] || '0',
      latestTotalHolding: totalHoldings[0] || '0',
      latestChange: changes[0] || '0',
      latestRatio: ratios[0] || '0%',
      latestFundHolding: fundHoldings[0] || '0',
      latestFundRatio: fundRatios[0] || '0%'
    }
    
    return {
      institutions: [],
      totalInstitutionalRatio: summaryData.latestRatio || '0%',
      institutionalTrend: summaryData.latestChange ? (summaryData.latestChange.startsWith('+') ? '增持' : summaryData.latestChange.startsWith('-') ? '减持' : '持平') : '未知',
      summaryData: summaryData
    } as any
  } catch (error) {
    console.error('解析机构持股汇总表格失败:', error)
    return null
  }
}

/**
 * 解析股东户数变化数据
 */
export function parseShareholderChanges(content: string): any | null {
  if (!content) return null

  try {
    // 解析股东户数变化表格数据
    const sectionIndex = content.indexOf('【2.股东户数变化】')
    
    if (sectionIndex !== -1) {
      const afterSection = content.substring(sectionIndex)
      
      // 查找【2.股东户数变化】后面的实际表格内容
      // 跳过章节标题，找到表格开始的位置
      const tableStart = afterSection.indexOf('┌')
      
      if (tableStart !== -1) {
        // 从表格开始位置提取内容
        const tableContent = afterSection.substring(tableStart)
        
        // 查找表格结束位置（下一个章节或文件结束）
        const nextSection3 = tableContent.indexOf('【3.')
        const nextSection4 = tableContent.indexOf('【4.')
        const nextSection1 = tableContent.indexOf('【1.')
        const nextSection = Math.min(
          nextSection3 === -1 ? Infinity : nextSection3,
          nextSection4 === -1 ? Infinity : nextSection4,
          nextSection1 === -1 ? Infinity : nextSection1
        )
        
        if (nextSection !== Infinity) {
          const finalTableContent = tableContent.substring(0, nextSection)
          
          const changesData = parseShareholderChangesTable(finalTableContent)
          if (changesData) {
            return changesData
          }
        } else {
          // 如果没有找到下一个章节，使用整个表格内容
          const changesData = parseShareholderChangesTable(tableContent)
          if (changesData) {
            return changesData
          }
        }
      } else {
        // 如果没有找到表格，尝试解析文本格式
        const textData = parseShareholderChangesText(afterSection)
        if (textData) {
          return textData
        }
      }
    }
    
    // 备用正则表达式匹配
    const changesMatch = content.match(/【2\.股东户数变化】([\s\S]*?)(?=【3\.|【4\.|$)/)
    
    // 如果匹配失败，尝试更宽松的匹配
    if (!changesMatch || !changesMatch[1] || changesMatch[1].length === 0) {
      const looseMatch = content.match(/【2\.股东户数变化】([\s\S]*?)(?=【|$)/)
      
      if (looseMatch && looseMatch[1] && looseMatch[1].length > 0) {
        const changesData = parseShareholderChangesTable(looseMatch[1])
        if (changesData) {
          return changesData
        }
      }
    }
    
    if (changesMatch && changesMatch[1]) {
      const changesData = parseShareholderChangesText(changesMatch[1])
      if (changesData) {
        return changesData
      }
    }

    // 解析股东户数变化（原有逻辑）
    const oldChangesMatch = content.match(/【股东户数变化】([\s\S]*?)(?=【|$)/)
    if (oldChangesMatch && oldChangesMatch[1]) {
      const changesContent = oldChangesMatch[1]
      const lines = changesContent.split('\n').filter(line => line.trim())
      
      const changes: Array<{
        date: string
        shareholderCount: string
        change: string
        changeRatio: string
      }> = []
      
      for (const line of lines) {
        const match = line.match(/(\d{4}-\d{2}-\d{2})\s+([\d,]+\.?\d*)\s+([+-]?[\d,]+\.?\d*)\s+([+-]?[\d,]+\.?\d*%?)/)
        if (match && match[1] && match[2] && match[3] && match[4]) {
          changes.push({
            date: match[1],
            shareholderCount: match[2],
            change: match[3],
            changeRatio: match[4]
          })
        }
      }

      return {
        changes,
        latestCount: changes.length > 0 ? changes[0]?.shareholderCount || '0' : '0',
        latestChange: changes.length > 0 ? changes[0]?.change || '0' : '0'
      }
    }

    return null
  } catch (error) {
    console.error('解析股东户数变化数据失败:', error)
    return null
  }
}

/**
 * 解析股东户数变化文本数据
 */
function parseShareholderChangesText(content: string): any | null {
  try {
    const lines = content.split('\n').filter(line => line.trim())
    
    const changes: Array<{
      date: string
      shareholderCount: string
      averageHolding: string
      change: string
    }> = []
    
    for (const line of lines) {
      // 匹配格式：报告日期: 2025-06-30, 2025-03-31, 2024-12-31, 2024-09-30
      if (line.includes('报告日期:')) {
        const datePart = line.split(':')[1]
        if (datePart) {
          const dates = datePart.split(',').map(d => d.trim())
          
          // 匹配股东户数行
          const shareholderLine = lines.find(l => l.includes('股东户数(户):'))
          if (shareholderLine) {
            const countPart = shareholderLine.split(':')[1]
            if (countPart) {
              const counts = countPart.split(',').map(c => c.trim())
              
              // 匹配户均持股行
              const averageLine = lines.find(l => l.includes('户均持股(股):'))
              if (averageLine) {
                const averagePart = averageLine.split(':')[1]
                if (averagePart) {
                  const averages = averagePart.split(',').map(a => a.trim())
                  
                  // 匹配变化行
                  const changeLine = lines.find(l => l.includes('较上期变化(户):'))
                  if (changeLine) {
                    const changePart = changeLine.split(':')[1]
                    if (changePart) {
                      const changes_data = changePart.split(',').map(c => c.trim())
                      
                      // 组合数据
                      for (let i = 0; i < dates.length; i++) {
                        changes.push({
                          date: dates[i] || '0',
                          shareholderCount: counts[i] || '0',
                          averageHolding: averages[i] || '0',
                          change: changes_data[i] || '0'
                        })
                      }
                    }
                  }
                }
              }
            }
          }
        }
        break
      }
    }
    
    if (changes.length > 0) {
      const firstChange = changes[0]
      return {
        changes,
        latestCount: firstChange?.shareholderCount || '0',
        latestChange: firstChange?.change || '0',
        trend: firstChange?.change?.startsWith('+') ? '增加' : firstChange?.change?.startsWith('-') ? '减少' : '持平'
      }
    }
    
    return null
  } catch (error) {
    console.error('解析股东户数变化文本数据失败:', error)
    return null
  }
}

/**
 * 解析股东户数变化表格数据
 */
function parseShareholderChangesTable(tableContent: string): any | null {
  try {
    // 清理数据，移除制表符和特殊字符（保留用于调试）
    // const cleanContent = tableContent.replace(/[\r\n\t]/g, ' ').replace(/\s+/g, ' ')
    
    // 提取所有数据行
    const dataRows = []
    const lines = tableContent.split('\n').filter(line => line.trim())
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (!line) continue
      
      // 匹配数据行：日期、股东户数、变动户数、变动幅度、股价、户均流通股、较上期变化
      // 使用全角字符"｜"进行匹配
      const match = line.match(/｜\s*(\d{4}-\d{2}-\d{2})\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜/)
      if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7]) {
        dataRows.push({
          date: match[1],
          shareholderCount: match[2].trim(),
          changeCount: match[3].trim(),
          changeRatio: match[4].trim(),
          stockPrice: match[5].trim(),
          avgShares: match[6].trim(),
          periodChange: match[7].trim()
        })
      }
    }
    
    if (dataRows.length === 0) {
      return null
    }
    
    // 构建汇总数据
    const summaryData = {
      dataRows,
      latestCount: dataRows[0]?.shareholderCount || '0',
      latestChange: dataRows[0]?.changeCount || '0',
      latestChangeRatio: dataRows[0]?.changeRatio || '0',
      latestStockPrice: dataRows[0]?.stockPrice || '0',
      latestAvgShares: dataRows[0]?.avgShares || '0',
      latestPeriodChange: dataRows[0]?.periodChange || '0'
    }
    
    const result = {
      changes: dataRows,
      latestCount: summaryData.latestCount,
      latestChange: summaryData.latestChange,
      summaryData: summaryData
    }
    
    return result
  } catch (error) {
    console.error('解析股东户数变化表格失败:', error)
    return null
  }
}

/**
 * 解析北向资金持股明细文本数据
 */
function parseNorthboundFundsText(content: string): any | null {
  try {
    const lines = content.split('\n').filter(line => line.trim())
    
    const funds: Array<{
      date: string
      shares: string
      ratio: string
      change: string
    }> = []
    
    for (const line of lines) {
      // 匹配格式：报告日期: 2025-06-30, 2025-03-31, 2024-12-31, 2024-09-30
      if (line.includes('报告日期:')) {
        const datePart = line.split(':')[1]
        if (datePart) {
          const dates = datePart.split(',').map(d => d.trim())
          
          // 匹配北向资金持股行
          const sharesLine = lines.find(l => l.includes('北向资金持股(股):'))
          if (sharesLine) {
            const sharesPart = sharesLine.split(':')[1]
            if (sharesPart) {
              const shares = sharesPart.split(',').map(s => s.trim())
              
              // 匹配持股比例行
              const ratioLine = lines.find(l => l.includes('持股比例:'))
              if (ratioLine) {
                const ratioPart = ratioLine.split(':')[1]
                if (ratioPart) {
                  const ratios = ratioPart.split(',').map(r => r.trim())
                  
                  // 匹配变化行
                  const changeLine = lines.find(l => l.includes('较上期变化(股):'))
                  if (changeLine) {
                    const changePart = changeLine.split(':')[1]
                    if (changePart) {
                      const changes = changePart.split(',').map(c => c.trim())
                      
                      // 组合数据
                      for (let i = 0; i < dates.length; i++) {
                        funds.push({
                          date: dates[i] || '0',
                          shares: shares[i] || '0',
                          ratio: ratios[i] || '0',
                          change: changes[i] || '0'
                        })
                      }
                    }
                  }
                }
              }
            }
          }
        }
        break
      }
    }
    
    if (funds.length > 0) {
      const firstFund = funds[0]
      return {
        funds,
        latestShares: firstFund?.shares || '0',
        latestRatio: firstFund?.ratio || '0',
        latestChange: firstFund?.change || '0',
        trend: firstFund?.change?.startsWith('+') ? '增持' : firstFund?.change?.startsWith('-') ? '减持' : '持平'
      }
    }
    
    return null
  } catch (error) {
    console.error('解析北向资金持股明细文本数据失败:', error)
    return null
  }
}

/**
 * 解析北向资金持股明细表格数据
 */
function parseNorthboundFundsTable(tableContent: string): any | null {
  try {
    // 提取所有数据行
    const dataRows = []
    const lines = tableContent.split('\n').filter(line => line.trim())
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (!line) continue
      
      // 匹配数据行：截止日期、持股数、占总股本比例、变动股数、变动幅度、股价、成交量
      // 使用全角字符"｜"进行匹配
      const match = line.match(/｜\s*(\d{4}-\d{2}-\d{2})\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜\s*([^｜]+)\s*｜/)
      if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6] && match[7]) {
        dataRows.push({
          date: match[1],
          shares: match[2].trim(),
          ratio: match[3].trim(),
          changeShares: match[4].trim(),
          changeRatio: match[5].trim(),
          stockPrice: match[6].trim(),
          volume: match[7].trim()
        })
      }
    }
    
    if (dataRows.length === 0) {
      return null
    }
    
    // 构建汇总数据
    const summaryData = {
      dataRows,
      latestShares: dataRows[0]?.shares || '0',
      latestRatio: dataRows[0]?.ratio || '0%',
      latestChangeShares: dataRows[0]?.changeShares || '0',
      latestChangeRatio: dataRows[0]?.changeRatio || '0%',
      latestStockPrice: dataRows[0]?.stockPrice || '0',
      latestVolume: dataRows[0]?.volume || '0'
    }
    
    // 计算总持股数量和比例
    const totalShares = dataRows.reduce((sum, row) => {
      const shares = parseFloat(row.shares.replace(/[^\d.]/g, ''))
      return sum + shares
    }, 0)
    
    const totalRatio = dataRows.reduce((sum, row) => {
      const ratio = parseFloat(row.ratio.replace(/[^\d.]/g, ''))
      return sum + ratio
    }, 0)
    
    const result = {
      funds: dataRows.map(row => ({
        name: `北向资金(${row.date})`,
        shares: row.shares,
        ratio: row.ratio,
        change: row.changeShares,
        changeRatio: row.changeRatio,
        marketValue: (parseFloat(row.shares.replace(/[^\d.]/g, '')) * parseFloat(row.stockPrice)).toFixed(2) + '元'
      })),
      totalShares: totalShares.toFixed(2) + '亿',
      totalRatio: totalRatio.toFixed(2) + '%',
      summaryData: summaryData
    }
    
    return result
  } catch (error) {
    console.error('解析北向资金持股明细表格失败:', error)
    return null
  }
}

/**
 * 解析北向资金持股明细
 */
function parseNorthboundFunds(content: string): any | null {
  if (!content) return null

  try {
    // 解析北向资金持股明细表格数据
    const sectionIndex = content.indexOf('【3.北向资金持股明细】')
    
    if (sectionIndex !== -1) {
      const afterSection = content.substring(sectionIndex)
      
      // 查找【3.北向资金持股明细】后面的实际表格内容
      // 需要跳过【4.机构持股明细】★，找到真正的北向资金表格
      const sectionEnd = afterSection.indexOf('【4.')
      
      if (sectionEnd !== -1) {
        // 在【3.】和【4.】之间查找北向资金表格
        const sectionContent = afterSection.substring(0, sectionEnd)
        
        // 查找北向资金表格的特征：截止日期、持股数(股)、占总股本比例等
        // 使用更精确的表格标识符来匹配北向资金表格
        const tableStart = sectionContent.indexOf('┌───────┬────────┬────────┬────────┬──────┬────────┬────────┐')
        
        if (tableStart !== -1) {
          const tableContent = sectionContent.substring(tableStart)
          
          // 查找表格结束位置
          const tableEnd = tableContent.indexOf('└───────┴────────┴────────┴────────┴──────┴────────┴────────┘')
          if (tableEnd !== -1) {
            const finalTableContent = tableContent.substring(0, tableEnd + '└───────┴────────┴────────┴────────┴──────┴────────┴────────┘'.length)
            
            // 验证这是北向资金表格而不是其他表格
            if (finalTableContent.includes('截止日期') && finalTableContent.includes('持股数(股)') && finalTableContent.includes('占总股本比例(%)')) {
              const fundsData = parseNorthboundFundsTable(finalTableContent)
              if (fundsData) {
                return fundsData
              }
            }
          }
        }
      }
      
      // 如果上述方法失败，尝试在整个内容中查找北向资金持股明细表格
      // 使用正则表达式来精确匹配北向资金表格
      const northboundTableMatch = content.match(/【3\.北向资金持股明细】[\s\S]*?┌───────┬────────┬────────┬────────┬──────┬────────┬────────┐[\s\S]*?截止日期[\s\S]*?持股数\(股\)[\s\S]*?占总股本比例\(%\)[\s\S]*?变动股数\(股\)[\s\S]*?变动幅度\(%\)[\s\S]*?股价\(元\)[\s\S]*?成交量\(股\)[\s\S]*?└───────┴────────┴────────┴────────┴──────┴────────┴────────┘/)
      
      if (northboundTableMatch) {
        const tableContent = northboundTableMatch[0]
        
        // 验证匹配到的表格确实是北向资金表格
        // 更严格的验证：必须包含所有北向资金表格的特征字段，且不能包含其他表格的特征
        if (tableContent.includes('截止日期') && tableContent.includes('持股数(股)') && tableContent.includes('占总股本比例(%)') &&
            tableContent.includes('变动股数(股)') && tableContent.includes('变动幅度(%)') && tableContent.includes('股价(元)') && tableContent.includes('成交量(股)') &&
            !tableContent.includes('报告日期') && !tableContent.includes('机构数量(家)') && !tableContent.includes('累计持有(股)')) {
          const fundsData = parseNorthboundFundsTable(tableContent)
          if (fundsData) {
            return fundsData
          }
        }
      }
    }
    
    // 如果上述方法都失败，尝试直接在整个内容中查找北向资金表格
    // 查找所有包含"截止日期"和"持股数(股)"的表格
    const allTables = content.match(/┌───────┬────────┬────────┬────────┬──────┬────────┬────────┐[\s\S]*?└───────┴────────┴────────┴────────┴──────┴────────┴────────┘/g)
    
    if (allTables) {
      for (let i = 0; i < allTables.length; i++) {
        const table = allTables[i]
        if (!table) continue
        
        // 检查是否是北向资金表格
        if (table.includes('截止日期') && table.includes('持股数(股)') && table.includes('占总股本比例(%)') && 
            table.includes('变动股数(股)') && table.includes('变动幅度(%)') && table.includes('股价(元)') && table.includes('成交量(股)')) {
          const fundsData = parseNorthboundFundsTable(table)
          if (fundsData) {
            return fundsData
          }
        }
      }
    }
    
    // 备用正则表达式匹配
    const northboundMatch = content.match(/【3\.北向资金持股明细】([\s\S]*?)(?=【4\.|【1\.|【2\.|$)/)
    
    // 如果匹配失败，尝试更宽松的匹配
    if (!northboundMatch || !northboundMatch[1] || northboundMatch[1].length === 0) {
      const looseMatch = content.match(/【3\.北向资金持股明细】([\s\S]*?)(?=【|$)/)
      
      if (looseMatch && looseMatch[1] && looseMatch[1].length > 0) {
        const fundsData = parseNorthboundFundsTable(looseMatch[1])
        if (fundsData) {
          return fundsData
        }
      }
    }
    
    if (northboundMatch && northboundMatch[1]) {
      const fundsData = parseNorthboundFundsText(northboundMatch[1])
      if (fundsData) {
        return fundsData
      }
    }

    // 解析北向资金持股明细（原有逻辑）
    const oldNorthboundMatch = content.match(/【北向资金持股明细】([\s\S]*?)(?=【|$)/)
    if (oldNorthboundMatch && oldNorthboundMatch[1]) {
      const northboundContent = oldNorthboundMatch[1]
      const lines = northboundContent.split('\n').filter(line => line.trim())
      
      const funds: Array<{
        name: string
        shares: string
        ratio: string
        change: string
        changeRatio: string
        marketValue: string
      }> = []
      
      for (const line of lines) {
        const match = line.match(/([^\s]+)\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*%?)\s+([+-]?[\d,]+\.?\d*)\s+([+-]?[\d,]+\.?\d*%?)\s+([\d,]+\.?\d*)/)
        if (match && match[1] && match[2] && match[3] && match[4] && match[5] && match[6]) {
          funds.push({
            name: match[1],
            shares: match[2],
            ratio: match[3],
            change: match[4],
            changeRatio: match[5],
            marketValue: match[6]
          })
        }
      }

      return {
        funds,
        totalShares: funds.reduce((sum, fund) => sum + parseFloat(fund.shares.replace(/,/g, '')), 0).toString(),
        totalRatio: funds.reduce((sum, fund) => sum + parseFloat(fund.ratio.replace('%', '')), 0).toFixed(2) + '%'
      }
    }

    return null
  } catch (error) {
    console.error('解析北向资金持股明细失败:', error)
    return null
  }
}

/**
 * 解析主力资金分布数据
 */
function parseMainFundsDistribution(content: string): MainFundsDistributionData | null {
  if (!content) return null

  try {
    const timeDistribution: Array<{
      period: string
      inflow: string
      outflow: string
      netFlow: string
    }> = []

    const priceDistribution: Array<{
      priceRange: string
      volume: string
      amount: string
      ratio: string
    }> = []

    // 解析时间段分布
    const timeMatch = content.match(/【时间段分布】([\s\S]*?)(?=【|$)/)
    if (timeMatch && timeMatch[1]) {
      const timeContent = timeMatch[1]
      const lines = timeContent.split('\n').filter(line => line.trim())
      
      for (const line of lines) {
        const match = line.match(/(\d{2}:\d{2}-\d{2}:\d{2})\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*)\s+([+-]?[\d,]+\.?\d*)/)
        if (match && match[1] && match[2] && match[3] && match[4]) {
          timeDistribution.push({
            period: match[1],
            inflow: match[2],
            outflow: match[3],
            netFlow: match[4]
          })
        }
      }
    }

    // 解析价格区间分布
    const priceMatch = content.match(/【价格区间分布】([\s\S]*?)(?=【|$)/)
    if (priceMatch && priceMatch[1]) {
      const priceContent = priceMatch[1]
      const lines = priceContent.split('\n').filter(line => line.trim())
      
      for (const line of lines) {
        const match = line.match(/([\d,]+\.?\d*-[\d,]+\.?\d*)\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*)\s+([\d,]+\.?\d*%?)/)
        if (match && match[1] && match[2] && match[3] && match[4]) {
          priceDistribution.push({
            priceRange: match[1],
            volume: match[2],
            amount: match[3],
            ratio: match[4]
          })
        }
      }
    }

    return {
      timeDistribution,
      priceDistribution
    }
  } catch (error) {
    console.error('解析主力资金分布数据失败:', error)
    return null
  }
}

/**
 * 解析主力追踪数据（带缓存优化）
 * @param content 原始内容
 * @returns 解析后的主力追踪数据
 */
export function parseMainFundsTracking(content: string): MainFundsTrackingData {
  if (!content) {
    return {
      fundsFlow: null,
      institutionalHoldings: null,
      fundsDistribution: null,
      northboundFunds: null,
      updateTime: '',
      summary: ''
    }
  }

  // 清理过期缓存
  cleanExpiredCache()

  // 生成缓存键
  const cacheKey = generateContentHash(content)
  
  // 检查缓存
  const cached = parseCache.get(cacheKey)
  if (cached) {
    cached.accessCount++
    cached.lastAccess = Date.now()
    return cached
  }

  try {
    // 并行解析各个部分的数据，提高性能
    const [fundsFlow, institutionalHoldings, fundsDistribution, northboundFunds] = [
      parseMainFundsFlow(content),
      parseInstitutionalHoldings(content),
      parseMainFundsDistribution(content),
      parseNorthboundFunds(content)
    ]

    // 提取更新时间
    const updateTimeMatch = content.match(/更新时间[：:]\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/)
    const updateTime = updateTimeMatch?.[1] || new Date().toLocaleString()

    // 生成总结
    let summary = ''
    if (fundsFlow?.netInflow.trend === '净流入') {
      summary += '主力资金净流入，'
    } else if (fundsFlow?.netInflow.trend === '净流出') {
      summary += '主力资金净流出，'
    }
    
    if (institutionalHoldings?.institutionalTrend === '增持') {
      summary += '机构增持明显'
    } else if (institutionalHoldings?.institutionalTrend === '减持') {
      summary += '机构减持明显'
    }

    const result: MainFundsTrackingData = {
      fundsFlow,
      institutionalHoldings,
      fundsDistribution,
      northboundFunds,
      updateTime,
      summary: summary || '主力资金流向平稳'
    }

    // 缓存结果
    parseCache.set(cacheKey, {
      ...result,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccess: Date.now()
    })

    return result
  } catch (error) {
    console.error('解析主力追踪数据失败:', error)
    return {
      fundsFlow: null,
      institutionalHoldings: null,
      fundsDistribution: null,
      northboundFunds: null,
      updateTime: '',
      summary: '数据解析失败'
    }
  }
}

/**
 * 异步解析主力追踪数据
 * @param content 原始内容
 * @returns Promise<解析后的主力追踪数据>
 */
export async function parseMainFundsTrackingAsync(content: string): Promise<MainFundsTrackingData> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const result = parseMainFundsTracking(content)
      resolve(result)
    }, 0)
  })
}

