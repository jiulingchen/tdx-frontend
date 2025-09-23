/**
 * 概念板块表格数据解析器
 * 专门用于解析概念板块的表格格式数据
 */

export interface ConceptTableItem {
  name: string
  code?: string
  description: string
  importance?: 'high' | 'medium' | 'low'
  category?: string
}

export interface ConceptTableData {
  items: ConceptTableItem[]
  total: number
  categories: string[]
}

/**
 * 解析概念板块表格数据
 * @param content 原始文本内容
 * @returns 解析后的概念板块表格数据
 */
export function parseConceptTable(content: string): ConceptTableData | null {
  if (!content || typeof content !== 'string') {
    return null
  }

  try {
    const result: ConceptTableData = {
      items: [],
      total: 0,
      categories: []
    }

    // 检查内容是否足够长，避免处理无意义的短字符串
    if (content.length < 10) {
      console.log('内容太短，无法解析概念板块数据')
      return null
    }

    // 按行分割内容
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '')
    
    // 查找表格数据
    let tableStartIndex = -1
    let tableEndIndex = lines.length
    
    // 查找表格开始位置（包含表头）
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      // 改进匹配条件，支持更多变体
      if ((line.includes('概念名称') && line.includes('概念解析')) || 
          (line.includes('概念名称') && line.includes('概念说明')) ||
          (line.includes('名称') && line.includes('解析'))) {
        tableStartIndex = i
        break
      }
    }
    
    // 查找表格结束位置（下一个章节或文件结束）
    if (tableStartIndex !== -1) {
      for (let i = tableStartIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim()
        // 检查是否是新的章节标题
        if ((line.startsWith('【') && line.includes('】')) || 
            line.startsWith('##') || 
            line.startsWith('#') ||
            /^\d+\.\s+\S/.test(line) ||  // 匹配 "4. 风险提示" 这样的格式
            line.includes('---') ||
            line.includes('===')) {
          tableEndIndex = i
          break
        }
      }
    }
    
    // 解析表格数据
    if (tableStartIndex !== -1) {
      for (let i = tableStartIndex; i < tableEndIndex; i++) {
        const line = lines[i].trim()
        
        // 跳过分隔行和表头
        if (line === '' || 
            /^[─\-_\s|｜]+$/.test(line) ||
            (line.includes('概念名称') && line.includes('概念解析')) ||
            (line.includes('概念名称') && line.includes('概念说明')) ||
            (line.includes('名称') && line.includes('解析'))) {
          continue
        }
        
        // 解析数据行
        const item = parseTableRow(line)
        if (item) {
          result.items.push(item)
        }
      }
    }
    
    // 如果没有找到表格，尝试解析示例格式
    if (result.items.length === 0) {
      result.items = parseExampleFormat(content)
    }
    
    // 如果仍然没有数据，尝试从API返回的content中提取概念板块数据
    if (result.items.length === 0) {
      // 首先尝试使用新的复杂文本解析函数
      result.items = parseComplexConceptText(content);
      
      // 如果新方法没有解析到数据，再尝试原来的方法
      if (result.items.length === 0) {
        // 尝试匹配类似 "｜冰雪产业  运营管理了吉林万科松花湖..." 这样的格式
        const lines = content.split(/\r?\n/)
        let inConceptSection = false
        
        for (const line of lines) {
          const trimmedLine = line.trim()
          // 检查是否进入概念板块区域
          if (trimmedLine.startsWith('3.概念板块')) {
            inConceptSection = true
            continue
          }
          
          // 检查是否离开概念板块区域
          if (inConceptSection && /^\d+\.\s*\S/.test(trimmedLine)) {
            // 新的章节开始，结束概念板块解析
            break
          }
          
          // 在概念板块区域内，尝试解析概念项
          if (inConceptSection) {
            // 匹配概念名称和描述在同一行的格式
            // 例如："冰雪产业        运营管理了吉林万科松花湖..."
            const conceptMatch = trimmedLine.match(/^(\S+?)\s{2,}(.+)$/)
            if (conceptMatch) {
              const name = conceptMatch[1].trim()
              const description = conceptMatch[2].trim()
              
              if (name && description && !name.includes('概念名称')) {
                // 提取概念代码（括号内的内容）
                const codeMatch = name.match(/\(([^)]+)\)/)
                const code = codeMatch ? codeMatch[1] : undefined
                const cleanName = name.replace(/\([^)]+\)/, '').trim()
                
                result.items.push({
                  name: cleanName,
                  code,
                  description,
                  importance: getImportanceFromDescription(description),
                  category: getCategoryFromDescription(description)
                })
              }
            }
          }
        }
      }
    }
    
    // 统计信息
    result.total = result.items.length
    
    // 提取分类信息
    const categories = new Set<string>()
    result.items.forEach(item => {
      if (item.category) {
        categories.add(item.category)
      }
    })
    result.categories = Array.from(categories)
    
    return result.items.length > 0 ? result : null
  } catch (error) {
    console.error('解析概念板块表格数据时出错:', error)
    return null
  }
}

/**
 * 解析表格行数据
 * @param line 表格行文本
 * @returns 解析后的概念项
 */
function parseTableRow(line: string): ConceptTableItem | null {
  try {
    // 处理竖线分隔的格式
    if (line.includes('｜') || line.includes('|')) {
      // 使用更精确的正则表达式
      const match = line.match(/^[｜|]\s*([^｜|]+?)\s*[｜|]\s*([^｜|]+?)\s*[｜|]/)
      
      if (match) {
        const name = match[1].trim()
        const description = match[2].trim()
        
        // 提取概念代码（括号内的内容）
        const codeMatch = name.match(/\(([^)]+)\)/)
        const code = codeMatch ? codeMatch[1] : undefined
        const cleanName = name.replace(/\([^)]+\)/, '').trim()
        
        return {
          name: cleanName,
          code,
          description,
          importance: getImportanceFromDescription(description),
          category: getCategoryFromDescription(description)
        }
      }
      
      // 回退到原来的分割方法
      const parts = line.split(/[｜|]/).map(part => part.trim()).filter(part => part !== '')
      
      if (parts.length >= 2) {
        const name = parts[0]
        const description = parts[1]
        
        // 提取概念代码（括号内的内容）
        const codeMatch = name.match(/\(([^)]+)\)/)
        const code = codeMatch ? codeMatch[1] : undefined
        const cleanName = name.replace(/\([^)]+\)/, '').trim()
        
        return {
          name: cleanName,
          code,
          description,
          importance: getImportanceFromDescription(description),
          category: getCategoryFromDescription(description)
        }
      }
    }
    
    // 处理空格分隔的格式
    if (line.includes('  ')) {
      const parts = line.split(/\s{2,}/).map(part => part.trim()).filter(part => part !== '')
      
      if (parts.length >= 2) {
        const name = parts[0]
        const description = parts.slice(1).join(' ')
        
        // 提取概念代码
        const codeMatch = name.match(/\(([^)]+)\)/)
        const code = codeMatch ? codeMatch[1] : undefined
        const cleanName = name.replace(/\([^)]+\)/, '').trim()
        
        return {
          name: cleanName,
          code,
          description,
          importance: getImportanceFromDescription(description),
          category: getCategoryFromDescription(description)
        }
      }
    }
    
    return null
  } catch (error) {
    console.error('解析表格行时出错:', error)
    return null
  }
}

/**
 * 解析示例格式数据
 * @param content 原始内容
 * @returns 解析后的概念项数组
 */
function parseExampleFormat(content: string): ConceptTableItem[] {
  const items: ConceptTableItem[] = []
  
  // 查找示例格式的数据
  const lines = content.split(/\r?\n/)
  
  for (const line of lines) {
    // 匹配示例格式：｜概念名称(代码)  ｜概念解析...｜
    const match = line.match(/^[｜|]\s*([^｜|]+)\s*[｜|]\s*([^｜|]+)\s*[｜|]/)
    
    if (match) {
      const name = match[1].trim()
      const description = match[2].trim()
      
      // 跳过表头行
      if (name.includes('概念名称') || description.includes('概念解析')) {
        continue
      }
      
      // 提取概念代码
      const codeMatch = name.match(/\(([^)]+)\)/)
      const code = codeMatch ? codeMatch[1] : undefined
      const cleanName = name.replace(/\([^)]+\)/, '').trim()
      
      items.push({
        name: cleanName,
        code,
        description,
        importance: getImportanceFromDescription(description),
        category: getCategoryFromDescription(description)
      })
    }
  }
  
  return items
}

/**
 * 解析包含换行符的复杂概念板块文本
 * @param content 原始内容
 * @returns 解析后的概念项数组
 */
function parseComplexConceptText(content: string): ConceptTableItem[] {
  const items: ConceptTableItem[] = [];
  
  // 提取概念板块部分
  const conceptSectionMatch = content.match(/3\.概念板块\s*([\s\S]*?)(?=4\.风险提示|$)/i);
  if (!conceptSectionMatch) {
    return items;
  }
  
  const conceptSection = conceptSectionMatch[1];
  
  // 按行分割
  const lines = conceptSection.split(/\r?\n/);
  
  let currentConcept: Partial<ConceptTableItem> | null = null;
  let descriptionLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // 跳过空行、表头和无关内容
    if (!trimmedLine || 
        trimmedLine.includes('概念名称') || 
        trimmedLine.includes('概念解析') ||
        /^[─\-_\s|｜]+$/.test(trimmedLine)) {
      continue;
    }
    
    // 检查是否是概念项的开始（概念名称后跟多个空格和描述）
    const conceptMatch = trimmedLine.match(/^(\S+?)\s{2,}(.*)$/);
    if (conceptMatch) {
      // 如果之前有一个概念项，先保存它
      if (currentConcept && descriptionLines.length > 0) {
        currentConcept.description = descriptionLines.join('\n').trim();
        items.push(currentConcept as ConceptTableItem);
      }
      
      // 开始新的概念项
      const name = conceptMatch[1].trim();
      const initialDescription = conceptMatch[2];
      
      // 提取概念代码（括号内的内容）
      const codeMatch = name.match(/\(([^)]+)\)/);
      const code = codeMatch ? codeMatch[1] : undefined;
      const cleanName = name.replace(/\([^)]+\)/, '').trim();
      
      currentConcept = {
        name: cleanName,
        code,
        importance: getImportanceFromDescription(initialDescription),
        category: getCategoryFromDescription(initialDescription)
      };
      
      descriptionLines = initialDescription ? [line.substring(line.indexOf(initialDescription)).trim()] : [];
      continue;
    }
    
    // 如果当前有概念项且行不为空，将行添加到描述中
    if (currentConcept && trimmedLine) {
      // 检查是否是新的概念项开始（仅概念名称）
      if (trimmedLine.length < 20 && !trimmedLine.includes('。') && trimmedLine.match(/^\S+$/)) {
        // 如果之前有一个概念项，先保存它
        if (currentConcept && descriptionLines.length > 0) {
          currentConcept.description = descriptionLines.join('\n').trim();
          items.push(currentConcept as ConceptTableItem);
        }
        
        // 开始新的概念项（只有名称）
        const name = trimmedLine;
        
        // 提取概念代码（括号内的内容）
        const codeMatch = name.match(/\(([^)]+)\)/);
        const code = codeMatch ? codeMatch[1] : undefined;
        const cleanName = name.replace(/\([^)]+\)/, '').trim();
        
        currentConcept = {
          name: cleanName,
          code,
          importance: 'medium',
          category: '其他'
        };
        
        descriptionLines = [];
        continue;
      }
      
      // 添加到当前概念的描述中
      descriptionLines.push(line);
    }
  }
  
  // 保存最后一个概念项
  if (currentConcept && descriptionLines.length > 0) {
    currentConcept.description = descriptionLines.join('\n').trim();
    items.push(currentConcept as ConceptTableItem);
  }
  
  return items;
}

/**
 * 从描述中提取重要性
 * @param description 概念描述
 * @returns 重要性级别
 */
function getImportanceFromDescription(description: string): 'high' | 'medium' | 'low' {
  const highKeywords = ['重要', '核心', '关键', '主要', '首批', '领先']
  const lowKeywords = ['一般', '普通', '次要', '辅助']
  
  const desc = description.toLowerCase()
  
  if (highKeywords.some(keyword => desc.includes(keyword))) {
    return 'high'
  }
  
  if (lowKeywords.some(keyword => desc.includes(keyword))) {
    return 'low'
  }
  
  return 'medium'
}

/**
 * 从描述中提取分类
 * @param description 概念描述
 * @returns 分类名称
 */
function getCategoryFromDescription(description: string): string {
  const categoryMap: Record<string, string> = {
    '金融': '金融科技',
    '支付': '金融科技',
    '银行': '金融科技',
    '证券': '金融科技',
    '持股': '机构持股',
    '基金': '机构持股',
    '投资': '机构持股',
    '科技': '科技创新',
    '技术': '科技创新',
    '创新': '科技创新',
    '新能源': '新能源',
    '环保': '环保',
    '医疗': '医疗健康',
    '医药': '医疗健康',
    '健康': '医疗健康',
    '消费': '消费',
    '零售': '消费',
    '制造': '制造业',
    '工业': '制造业',
    '汽车': '制造业',
    '房地产': '房地产',
    '建筑': '房地产',
    '教育': '教育',
    '文化': '文化传媒',
    '传媒': '文化传媒',
    '娱乐': '文化传媒'
  }
  
  for (const [keyword, category] of Object.entries(categoryMap)) {
    if (description.includes(keyword)) {
      return category
    }
  }
  
  return '其他'
}

/**
 * 生成示例数据
 * @returns 示例概念表格数据
 */
export function generateExampleData(): ConceptTableData {
  return {
    items: [
      {
        name: '跨境支付',
        code: 'CIPS',
        description: 'CIPS是我国重要的金融市场基础设施，在助力人民币国际化等方面发挥着重要作用。公司是首批直接参与者之一。',
        importance: 'high',
        category: '金融科技'
      },
      {
        name: '证金持股',
        code: '证金',
        description: '截止2022年03月31日,中国证券金融股份有限公司持有平安银行42923.27万股。',
        importance: 'medium',
        category: '机构持股'
      }
    ],
    total: 2,
    categories: ['金融科技', '机构持股']
  }
}

export default {
  parseConceptTable,
  generateExampleData
}