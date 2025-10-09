/**
 * 行业分析数据解析器
 */

/**
 * 解析所属行业数据
 */
export function parseBelongingIndustry(content: string): string {
  if (!content) return ''
  
  const sectionStart = content.indexOf('【2.所属行业】')
  if (sectionStart === -1) return ''
  
  const sectionEnd = content.indexOf('【3.行业动态】')
  const sectionContent = sectionEnd === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, sectionEnd)
  
  // 查找具体内容行
  const lines = sectionContent.split(/\r?\n/)
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // 跳过空行和标题行
    if (!line || line.includes('【') || line.includes('】')) {
      continue
    }
    
    // 返回找到的内容（包括"暂无数据"）
    return line
  }
  
  return '暂无所属行业数据'
}

/**
 * 解析行业动态数据
 */
export function parseIndustryTrends(content: string): string {
  if (!content) return ''
  
  // 查找【3.行业动态】标记，支持带★符号的格式
  const sectionStart = content.indexOf('【3.行业动态】')
  if (sectionStart === -1) return ''
  
  // 查找下一个【】标记来确定行业动态内容的结束位置
  const nextSectionStart = content.indexOf('【', sectionStart + 1)
  
  // 截取行业动态部分的内容
  const sectionContent = nextSectionStart === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, nextSectionStart)
  
  const lines = sectionContent.split(/\r?\n/)
  
  // 查找行业动态内容，跳过标题行
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // 跳过空行
    if (!line) continue
    
    // 如果遇到下一个【】标记，说明行业动态内容结束
    if (line.includes('【') && line.includes('】')) break
    
    // 如果这一行是"暂无数据"，直接返回
    if (line === '暂无数据') return '暂无数据'
    
    // 如果这一行有实际内容，返回它
    if (line) return line
  }
  
  return '暂无行业动态数据'
}

/**
 * 解析行业地位数据（从行业分析数据中提取）
 */
export function parseIndustryPositionFromAnalysis(content: string): string {
  if (!content) return ''
  
  const sectionStart = content.indexOf('【1.行业地位】')
  if (sectionStart === -1) return ''
  
  const sectionEnd = content.indexOf('【2.所属行业】')
  const sectionContent = sectionEnd === -1 
    ? content.substring(sectionStart)
    : content.substring(sectionStart, sectionEnd)
  
  // 查找具体内容行
  const lines = sectionContent.split(/\r?\n/)
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // 跳过空行和标题行
    if (!line || line.includes('【') || line.includes('】')) {
      continue
    }
    
    // 返回找到的内容
    return line
  }
  
  return '暂无行业地位数据'
}
