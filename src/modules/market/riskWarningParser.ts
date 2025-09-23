/**
 * 风险提示数据解析器
 * 用于解析风险提示相关的文本内容
 */

export interface RiskWarningData {
  content?: string
  categories?: Array<{
    name: string
    type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other'
    level: 'high' | 'medium' | 'low'
    description: string
    details?: string[]
  }>
  indicators?: {
    headers?: string[]
    rows?: any[][]
  }
  summary?: Array<{
    label: string
    value: string
    type?: 'high' | 'medium' | 'low' | 'neutral'
  }>
  reminders?: Array<{
    title: string
    content: string
    severity: 'high' | 'medium' | 'low'
    actions?: string[]
  }>
  rawContent?: string
}

/**
 * 解析风险提示数据
 * @param content 原始文本内容
 * @returns 解析后的风险提示数据
 */
export function parseRiskWarning(content: string): RiskWarningData | null {
  if (!content || typeof content !== 'string') {
    return null
  }

  try {
    // 初始化结果对象
    const result: RiskWarningData = {
      content: '',
      categories: [],
      indicators: {
        headers: ['指标名称', '当前值', '风险等级'],
        rows: []
      },
      summary: [],
      reminders: []
    }

    // 按行分割内容
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '')

    // 查找风险类别 - 特别处理示例格式
    const categories: Array<{
      name: string
      type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other'
      level: 'high' | 'medium' | 'low'
      description: string
      details?: string[]
    }> = []
    
    // 查找以【】或独立行标记的标题和内容
    let currentCategory: string | null = null
    let currentDetails: string[] = []
    
    // 定义需要提取的分类
    const targetCategories = ['监管问询', '违规稽查', '特别处理']
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      // 匹配【标题】格式或者独立行标题
      let headerText: string | null = null;
      
      // 首先检查【标题】格式
      const bracketMatch = line.match(/^【([^】]+)】$/)
      if (bracketMatch) {
        headerText = bracketMatch[1]
      } 
      // 然后检查独立行标题（没有空格的短行）
      else if (line.length > 0 && line.length <= 10 && !line.includes(' ') && !/^\d+[.．、]/.test(line)) {
        headerText = line
      }
      
      if (headerText) {
        // 忽略类似"4.风险提示"这样的编号标题
        if (/^\d+[.．、]/.test(headerText)) {
          continue;
        }
        
        // 只处理目标分类
        if (!targetCategories.includes(headerText)) {
          // 如果当前是目标分类，需要先保存
          if (currentCategory && targetCategories.includes(currentCategory)) {
            const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium'
            categories.push({
              name: currentCategory,
              type: 'regulatory', // 默认为监管类型
              level: level,
              description: currentDetails.join(' ') || '暂无详细信息',
              details: currentDetails
            })
          }
          
          // 如果是目标分类，开始新的分类
          if (targetCategories.includes(headerText)) {
            currentCategory = headerText
            currentDetails = []
          } else {
            // 重置当前分类状态
            currentCategory = null
            currentDetails = []
          }
          continue
        }
        
        // 如果已有分类，保存之前的分类
        if (currentCategory && targetCategories.includes(currentCategory)) {
          const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium'
          categories.push({
            name: currentCategory,
            type: 'regulatory', // 默认为监管类型
            level: level,
            description: currentDetails.join(' ') || '暂无详细信息',
            details: currentDetails
          })
        }
        
        // 开始新的目标分类
        currentCategory = headerText
        currentDetails = []
        continue
      }
      
      // 如果有当前分类，添加详情
      if (currentCategory && targetCategories.includes(currentCategory) && line) {
        currentDetails.push(line)
      }
    }
    
    // 保存最后一个分类
    if (currentCategory && targetCategories.includes(currentCategory)) {
      const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium'
      categories.push({
        name: currentCategory,
        type: 'regulatory',
        level: level,
        description: currentDetails.join(' ') || '暂无详细信息',
        details: currentDetails
      })
    }
    
    result.categories = categories

    // 查找风险指标表格
    // 查找包含表头的行
    const indicatorHeaderIndex = lines.findIndex(line => 
      (line.includes('指标') || line.includes('名称')) && 
      (line.includes('值') || line.includes('等级') || line.includes('风险'))
    )
    
    if (indicatorHeaderIndex !== -1) {
      // 从表头后几行开始查找数据行
      const dataLines = lines.slice(indicatorHeaderIndex + 1, indicatorHeaderIndex + 20)
      const indicatorRows: any[][] = []
      
      dataLines.forEach(line => {
        // 匹配指标行（通常包含冒号或特定分隔符）
        const indicatorMatch = line.match(/^([^:：\t]+)[:：\t]+(.+)$/)
        if (indicatorMatch) {
          const name = indicatorMatch[1].trim()
          const valueAndLevel = indicatorMatch[2].trim()
          
          // 尝试分离值和风险等级
          let value = valueAndLevel
          let level = 'medium'
          
          if (valueAndLevel.includes('高风险')) {
            value = valueAndLevel.replace('高风险', '').trim()
            level = 'high'
          } else if (valueAndLevel.includes('中风险')) {
            value = valueAndLevel.replace('中风险', '').trim()
            level = 'medium'
          } else if (valueAndLevel.includes('低风险')) {
            value = valueAndLevel.replace('低风险', '').trim()
            level = 'low'
          }
          
          indicatorRows.push([name, value, level])
        }
      })
      
      if (indicatorRows.length > 0) {
        result.indicators = {
          headers: ['指标名称', '当前值', '风险等级'],
          rows: indicatorRows
        }
      }
    }

    // 查找提醒事项
    const reminderSections: Array<{
      title: string
      content: string
      severity: 'high' | 'medium' | 'low'
      actions?: string[]
    }> = []
    
    // 对于示例数据，我们直接基于已识别的分类创建提醒事项
    if (categories.length > 0) {
      categories.forEach(category => {
        reminderSections.push({
          title: category.name,
          content: category.description,
          severity: category.level
        })
      })
    } else {
      // 查找以"提醒"、"注意"、"提示"等开头的段落（备用方案）
      const reminderRegex = /(提醒|注意|提示|建议)[^\n\r]*[:：]?(.*)/
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const match = line.match(reminderRegex)
        if (match) {
          const title = match[0].trim()
          let content = match[2] ? match[2].trim() : ''
          let severity: 'high' | 'medium' | 'low' = 'medium'
          
          // 如果当前行没有足够的内容，收集后续行
          if (content.length < 10) {
            let j = i + 1
            while (j < lines.length && !lines[j].match(reminderRegex) && lines[j].trim() !== '') {
              content += ' ' + lines[j].trim()
              j++
            }
          }
          
          // 确定严重程度
          if (title.includes('高') || title.includes('严重') || content.includes('必须') || content.includes('立即')) {
            severity = 'high'
          } else if (title.includes('低') || title.includes('轻微')) {
            severity = 'low'
          }
          
          reminderSections.push({
            title,
            content,
            severity
          })
        }
      }
    }
    
    if (reminderSections.length > 0) {
      result.reminders = reminderSections
    }

    // 查找摘要信息
    const summaryItems: Array<{
      label: string
      value: string
      type?: 'high' | 'medium' | 'low' | 'neutral'
    }> = []
    
    // 查找包含"总体"、"整体"、"综合"等关键词的行
    const summaryLines = lines.filter(line => 
      (line.includes('总体') || line.includes('整体') || line.includes('综合')) &&
      line.includes('风险')
    )

    summaryLines.forEach(line => {
      // 简单提取摘要信息
      const label = "总体风险评估"
      const value = line.trim()
      let type: 'high' | 'medium' | 'low' | 'neutral' = 'neutral'
      
      if (value.includes('高') || value.includes('严重')) {
        type = 'high'
      } else if (value.includes('低') || value.includes('轻微')) {
        type = 'low'
      } else if (value.includes('中') || value.includes('一般')) {
        type = 'medium'
      }
      
      summaryItems.push({
        label,
        value,
        type
      })
    })
    
    // 如果没有找到专门的摘要，查找第一个包含风险的句子
    if (summaryItems.length === 0) {
      const riskSummaryLine = lines.find(line => 
        line.includes('风险') && line.length > 10 && line.length < 200
      )
      
      if (riskSummaryLine) {
        summaryItems.push({
          label: "风险概述",
          value: riskSummaryLine.trim(),
          type: 'neutral'
        })
      }
    }
    
    if (summaryItems.length > 0) {
      result.summary = summaryItems
    }

    // 设置原始内容
    result.content = content
    result.rawContent = content

    // 如果没有任何结构化数据，但有内容，则至少返回原始内容
    if (
      (!result.categories || result.categories.length === 0) &&
      (!result.indicators?.rows || result.indicators.rows.length === 0) &&
      (!result.reminders || result.reminders.length === 0) &&
      (!result.summary || result.summary.length === 0)
    ) {
      // 至少返回原始内容
      if (content.length > 0) {
        return {
          content: content,
          categories: [],
          indicators: {
            headers: ['指标名称', '当前值', '风险等级'],
            rows: []
          },
          summary: [],
          reminders: [],
          rawContent: content
        }
      }
      return null
    }

    return result
  } catch (error) {
    console.error('解析风险提示数据时出错:', error)
    // 出错时至少返回原始内容
    return {
      content: content,
      categories: [],
      indicators: {
        headers: ['指标名称', '当前值', '风险等级'],
        rows: []
      },
      summary: [],
      reminders: [],
      rawContent: content
    }
  }
}