/**
 * 机构持股明细数据解析器
 */

import type { 
  InstitutionalHolding, 
  InstitutionalHoldingsData, 
  CompleteInstitutionalHoldingsData 
} from '../types/institutionalHoldingsTypes'

/**
 * 解析机构持股明细数据
 * @param content 原始文本内容
 * @returns 解析后的机构持股明细数据
 */
export const parseInstitutionalHoldingsData = (content: string): CompleteInstitutionalHoldingsData => {
  const result: CompleteInstitutionalHoldingsData = {
    periods: []
  }

  // 按截止日期分割数据，使用更简单的方法
  const periods: Array<{ date: string; content: string }> = []
  
  // 使用split方法分割，然后重新组合
  const parts = content.split(/截止日期:\s*(\d{4}-\d{2}-\d{2})/)
  
  for (let i = 1; i < parts.length; i += 2) {
    const date = parts[i]
    const content = parts[i + 1] || ''
    
    if (date && content) {
      // 重新组合完整的内容
      const fullContent = `截止日期: ${date}${content}`
      
      periods.push({
        date,
        content: fullContent
      })
    }
  }
  
  // 如果没有找到时期分割，尝试解析整个内容
  if (periods.length === 0) {
    const singleDateMatch = content.match(/截止日期:\s*(\d{4}-\d{2}-\d{2})/)
    if (singleDateMatch && singleDateMatch[1]) {
      periods.push({
        date: singleDateMatch[1],
        content: content
      })
    }
  }
  
  for (const period of periods) {
    const periodData = parsePeriodData(period.date, period.content)
    if (periodData) {
      result.periods.push(periodData)
    }
  }

  // 设置最新数据
  if (result.periods.length > 0) {
    result.latest = result.periods[0]
  }

  return result
}

/**
 * 解析单个时期的数据
 * @param endDate 截止日期
 * @param content 时期内容
 * @returns 解析后的时期数据
 */
const parsePeriodData = (endDate: string, content: string): InstitutionalHoldingsData | null => {
  try {
    const holdings: InstitutionalHolding[] = []
    
    // 查找表格数据部分
    const tableMatch = content.match(/┌.*?┐([\s\S]*?)└.*?┘/)
    if (!tableMatch) {
      console.log('未找到表格数据:', endDate)
      return null
    }

    const tableContent = tableMatch[1]
    
    if (!tableContent) {
      console.log('表格内容为空:', endDate)
      return null
    }
    
    // 按行分割数据，处理跨行情况
    const lines = tableContent.split(/\r?\n/).filter(line => 
      line.trim() && 
      line.includes('｜')
    )

    // 处理多行股东名称的情况
    const processedLines: string[] = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (!line) continue
      const trimmed = line.trim()
      
      // 跳过表头和分隔线
      if (trimmed.includes('股东名称') || 
          trimmed.includes('├') || 
          trimmed.includes('┼') || 
          trimmed.includes('┤') ||
          !trimmed.startsWith('｜')) {
        continue
      }
      
      // 检查是否是完整的数据行（包含所有5列数据）
      const columns = trimmed.split('｜').map(col => col.trim()).filter(col => col)
      
      if (columns.length >= 5) {
        // 完整的数据行
        processedLines.push(trimmed)
      } else if (columns.length > 0) {
        // 不完整的行，检查是否可以与前面的行合并
        if (processedLines.length > 0) {
          const lastLine = processedLines[processedLines.length - 1]
          if (!lastLine) continue
          const lastColumns = lastLine.split('｜').map(col => col.trim()).filter(col => col)
          
          if (lastColumns.length >= 5 && columns[0]) {
            // 将不完整的行合并到最后一个完整行
            const mergedName = lastColumns[0] + columns[0]
            const mergedLine = `｜${mergedName}｜${lastColumns.slice(1).join('｜')}｜`
            processedLines[processedLines.length - 1] = mergedLine
          }
        }
      }
    }

    // 解析处理后的行
    for (const line of processedLines) {
      const holding = parseHoldingLine(line)
      if (holding) {
        holdings.push(holding)
      }
    }

    return {
      endDate,
      holdings,
      totalShares: calculateTotalShares(holdings),
      totalCirculatingRatio: calculateTotalCirculatingRatio(holdings)
    }
  } catch (error) {
    console.log('解析机构持股明细数据失败:', error)
    return null
  }
}

/**
 * 解析单行持股数据
 * @param line 数据行
 * @returns 解析后的持股信息
 */
const parseHoldingLine = (line: string): InstitutionalHolding | null => {
  try {
    // 清理行数据，移除表格边框字符和换行符
    const cleanLine = line.replace(/[┌┐├┤┼┴┬└┘]/g, '').replace(/\r?\n/g, '').trim()
    
    // 按｜分割列
    const columns = cleanLine.split('｜').map(col => col.trim()).filter(col => col)
    
    if (columns.length < 5) {
      return null
    }

    const holding = {
      name: columns[0] || '',
      shares: columns[1] || '',
      circulatingRatio: columns[2] || '',
      type: columns[3] || '',
      change: columns[4] || ''
    }

    return holding
  } catch (error) {
    console.log('解析持股行数据失败:', error, line)
    return null
  }
}

/**
 * 计算总持股数
 * @param holdings 持股列表
 * @returns 总持股数
 */
const calculateTotalShares = (_holdings: InstitutionalHolding[]): string => {
  // 这里可以根据需要实现总持股数的计算逻辑
  // 由于原始数据中的持股数格式不统一（有"亿"、"万"等单位），
  // 暂时返回空字符串，后续可以根据需要实现单位转换
  return ''
}

/**
 * 计算总流通股比
 * @param holdings 持股列表
 * @returns 总流通股比
 */
const calculateTotalCirculatingRatio = (_holdings: InstitutionalHolding[]): string => {
  // 这里可以根据需要实现总流通股比的计算逻辑
  // 需要将百分比字符串转换为数字进行计算
  return ''
}

/**
 * 格式化持股数量
 * @param shares 持股数量字符串
 * @returns 格式化后的持股数量
 */
export const formatShares = (shares: string): string => {
  if (!shares) return ''
  
  // 移除多余的空格和特殊字符
  return shares.replace(/\s+/g, '').trim()
}

/**
 * 格式化持股比例
 * @param ratio 持股比例字符串
 * @returns 格式化后的持股比例
 */
export const formatRatio = (ratio: string): string => {
  if (!ratio) return ''
  
  // 移除多余的空格和特殊字符
  return ratio.replace(/\s+/g, '').trim()
}

/**
 * 格式化变动情况
 * @param change 变动情况字符串
 * @returns 格式化后的变动情况
 */
export const formatChange = (change: string): string => {
  if (!change) return ''
  
  // 移除多余的空格和特殊字符
  return change.replace(/\s+/g, '').trim()
}
