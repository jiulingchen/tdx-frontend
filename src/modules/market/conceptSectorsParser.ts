/**
 * 概念板块数据解析器
 * 用于解析概念板块相关的文本内容
 */

export interface ConceptSectorsData {
  headers?: string[]
  rows?: any[][]
  summary?: Array<{
    label: string
    value: string
  }>
  hotConcepts?: string[]
  trends?: Array<{
    concept: string
    change: string
    details: string[]
  }>
  rawContent?: string
}

/**
 * 解析概念板块数据
 * @param content 原始文本内容
 * @returns 解析后的概念板块数据
 */
export function parseConceptSectors(content: string): ConceptSectorsData | null {
  if (!content || typeof content !== 'string') {
    return null
  }

  try {
    // 初始化结果对象
    const result: ConceptSectorsData = {
      headers: [],
      rows: [],
      summary: [],
      hotConcepts: [],
      trends: []
    }

    // 按行分割内容
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '')

    // 查找热门概念
    const hotConceptsLines = lines.filter(line => 
      line.includes('热门概念') || 
      line.includes('热点概念') || 
      line.includes('热门题材') ||
      line.includes('热点题材')
    )

    if (hotConceptsLines.length > 0) {
      // 提取概念词
      const conceptRegex = /(?:热门|热点)(?:概念|题材)[：:]?\s*([^。\n\r]+)/
      hotConceptsLines.forEach(line => {
        const match = line.match(conceptRegex)
        if (match && match[1]) {
          // 分割概念词
          const concepts = match[1].split(/[,，、\s]+/).filter(c => c.trim() !== '')
          result.hotConcepts = [...(result.hotConcepts || []), ...concepts]
        }
      })
    }

    // 查找包含"概念"的行，提取概念词
    const conceptLines = lines.filter(line => 
      line.includes('概念') && 
      !line.includes('热门概念') && 
      !line.includes('热点概念') &&
      line.match(/[\u4e00-\u9fa5]+概念/)
    )

    conceptLines.forEach(line => {
      const conceptMatch = line.match(/([\u4e00-\u9fa5]+概念)/g)
      if (conceptMatch) {
        result.hotConcepts = [...(result.hotConcepts || []), ...conceptMatch]
      }
    })

    // 去重热门概念
    if (result.hotConcepts) {
      result.hotConcepts = [...new Set(result.hotConcepts)]
    }

    // 查找表格数据
    // 查找可能的表头
    let tableStartIndex = -1
    let headers: string[] = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (!line) continue
      // 查找包含常见表头关键词的行
      if (line.includes('概念名称') && line.includes('概念解析')) {
        // 提取表头
        headers = ['概念名称', '概念解析']
        tableStartIndex = i + 1
        result.headers = headers
        break
      } else if (line.includes('概念名称') || line.includes('概念板块') || line.includes('相关概念')) {
        // 尝试提取表头
        headers = line.split(/[,，\t|｜]+/).map(h => h.trim()).filter(h => h !== '')
        if (headers.length > 1) {
          tableStartIndex = i + 1
          result.headers = headers
          break
        }
      }
    }

    // 如果找到了表头，尝试提取表格数据
    if (tableStartIndex !== -1 && headers.length > 0) {
      const tableRows: any[][] = []
      
      // 从表头下一行开始查找数据行
      for (let i = tableStartIndex; i < lines.length; i++) {
        const line = lines[i]?.trim()
        if (!line || line === '') continue
        
        // 跳过分隔行（只有空格或特殊字符的行）
        if (/^[─\-_\s]+$/.test(line)) continue
        
        // 检查是否是新的章节标题（以【或数字开头）
        if (line.startsWith('【') || /^\d+\./.test(line)) break
        
        // 尝试分割行数据
        if (line.includes('  ')) {
          // 使用双空格分割
          const row = line.split(/\s{2,}/).map(cell => cell.trim()).filter(cell => cell !== '')
          if (row.length >= Math.min(headers.length, 2)) {
            tableRows.push(row)
          }
        } else if (line.includes('\t')) {
          // 使用制表符分割
          const row = line.split(/\t/).map(cell => cell.trim()).filter(cell => cell !== '')
          if (row.length >= Math.min(headers.length, 2)) {
            tableRows.push(row)
          }
        } else if (line.includes('|')) {
          // 使用竖线分割
          const row = line.split(/\s*\|\s*/).map(cell => cell.trim()).filter(cell => cell !== '')
          if (row.length >= Math.min(headers.length, 2)) {
            tableRows.push(row)
          }
        } else {
          // 对于示例中的格式，手动解析
          const conceptNameMatch = line.match(/^([\u4e00-\u9fa5]+\([^)]+\)|[\u4e00-\u9fa5]+)\s+/)
          if (conceptNameMatch) {
            const conceptName = conceptNameMatch[1]
            const conceptDesc = line.substring(conceptNameMatch[0].length).trim()
            tableRows.push([conceptName, conceptDesc])
          }
        }
      }
      
      if (tableRows.length > 0) {
        result.rows = tableRows
      }
    }

    // 如果没有找到结构化表格，尝试查找简单的概念列表
    if ((!result.rows || result.rows.length === 0) && lines.length > 0) {
      const conceptDataRows: any[][] = []
      
      // 遍历所有行，查找概念数据
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]?.trim()
        if (!line || line === '' || line.includes('概念名称') || line.includes('概念解析')) continue
        
        // 匹配概念格式，如"跨境支付(CIPS)  CIPS是我国重要的..."
        const conceptPattern = /^([\u4e00-\u9fa5]+\([^)]+\)|[\u4e00-\u9fa5]+)\s{2,}(.+)$/
        const match = line.match(conceptPattern)
        if (match) {
          conceptDataRows.push([match[1], match[2]])
        }
      }
      
      if (conceptDataRows.length > 0) {
        result.rows = conceptDataRows
        if (!result.headers || result.headers.length === 0) {
          result.headers = ['概念名称', '概念解析']
        }
      }
    }

    // 查找趋势信息
    const trendLines = lines.filter(line => 
      line.includes('上涨') || 
      line.includes('下跌') || 
      line.includes('增长') ||
      line.includes('减少')
    )

    if (trendLines.length > 0) {
      const trends = trendLines.slice(0, 5).map(line => {
        // 简单提取概念和变化信息
        const conceptMatch = line.match(/([\u4e00-\u9fa5]+概念)/)
        const concept = conceptMatch ? conceptMatch[1] : '未知概念'
        
        const changeMatch = line.match(/(上涨|下跌|增长|减少|新进|退出)(\d+\.?\d*)?[%％]?/)
        const change = changeMatch ? changeMatch[0] : '无变化'
        
        return {
          concept: concept as string,
          change,
          details: [line.trim()]
        }
      })
      
      result.trends = trends
    }

    // 查找摘要信息
    const summaryKeywords = ['总计', '共计', '涉及', '覆盖', '包含']
    const summaryLines = lines.filter(line => 
      summaryKeywords.some(keyword => line.includes(keyword))
    )

    if (summaryLines.length > 0) {
      const summary = summaryLines.slice(0, 3).map(line => {
        // 简单提取摘要信息
        const cleanLine = line.replace(/^[•\s\d\.①-⑩]+/, '').trim()
        const parts = cleanLine.split(/[:：]/)
        
        return {
          label: parts[0] || '相关信息',
          value: parts[1] || cleanLine
        }
      })
      
      result.summary = summary
    }

    // 从概念名称中提取热门概念
    if (result.rows && result.rows.length > 0 && (!result.hotConcepts || result.hotConcepts.length === 0)) {
      const hotConcepts: string[] = []
      result.rows.forEach(row => {
        if (row[0]) {
          // 提取括号内的内容，如"CIPS"
          const bracketMatch = row[0].match(/\(([^)]+)\)/)
          if (bracketMatch) {
            hotConcepts.push(bracketMatch[1])
          }
          // 也添加完整概念名称
          hotConcepts.push(row[0])
        }
      })
      result.hotConcepts = hotConcepts
    }

    // 如果没有任何数据，返回null
    if (
      (!result.hotConcepts || result.hotConcepts.length === 0) &&
      (!result.rows || result.rows.length === 0) &&
      (!result.trends || result.trends.length === 0) &&
      (!result.summary || result.summary.length === 0)
    ) {
      return null
    }

    return result
  } catch (error) {
    return null
  }
}

export default {
  parseConceptSectors
}