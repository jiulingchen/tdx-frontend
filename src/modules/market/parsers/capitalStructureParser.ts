/**
 * 股本结构数据解析器
 * 负责解析【1.股本结构】部分的数据
 */

export interface CapitalStructureData {
  dates: string[]
  data: Array<{[key: string]: string}>
}

/**
 * 解析股本结构部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股本结构数据
 */
export const parseStructureSection = (content: string): CapitalStructureData | null => {
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 查找【1.股本结构】部分

  // 尝试多种匹配方式
  let structureMatch = normalizedContent.match(/【1\.股本结构】\n([\s\S]*?)(?=\n【2\.股本变化】)/);
  if (!structureMatch) {
    // 尝试其他匹配方式
    structureMatch = normalizedContent.match(/【1\.股本结构】([\s\S]*?)(?=【2\.股本变化】)/);
    }

  if (!structureMatch) {
    // 尝试更宽松的匹配
    structureMatch = normalizedContent.match(/【1\.股本结构】([\s\S]*?)(?=\n【2\.|$)/);
    }

  let sectionContent = '';
  if (structureMatch && structureMatch[1]) {
    sectionContent = structureMatch[1];
    } else {
    const allMatches = normalizedContent.match(/【.*股本结构.*】/g);
    return null;
  }

  // 检查是否有数据
  if (sectionContent.includes('暂无数据')) {
    return {
      dates: [],
      data: []
    }
  }

  const result = parseStructureContent(sectionContent);
  return result;
}

/**
 * 解析股本结构内容
 * @param content 股本结构部分的内容
 * @returns 解析后的股本结构数据
 */
const parseStructureContent = (content: string): CapitalStructureData => {
  const lines = content.split('\n').filter(line => line.trim())
  lines.forEach((line, index) => {
    });

  // 查找表头行（包含日期信息的行）
  let headerIndex = -1
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line && line.includes('｜') && line.includes('2025-06-30')) {
      headerIndex = i
      break
    }
  }

  if (headerIndex === -1) {
    return {
      dates: [],
      data: []
    }
  }

  const headerLine = lines[headerIndex]
  if (!headerLine) {
    return {
      dates: [],
      data: []
    }
  }

  // 按｜分割表头，提取日期
  const headerParts = headerLine.split('｜').map(part => part.trim()).filter(part => part)
  // 提取日期列（跳过第一列"单位(股)"）
  const dates = headerParts.slice(1)
  const data = []

  // 从表头行之后开始解析数据
  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = lines[i]?.trim()
    if (!line) continue

    // 跳过分隔线
    if (line.includes('├') || line.includes('└') || line.includes('┌') || line.includes('┤') || line.includes('┘') || line.includes('┐')) {
      continue
    }

    // 检查是否是数据行（包含｜字符）
    if (line.includes('｜')) {
      const parts = line.split('｜').map(part => part.trim()).filter(part => part)
      if (parts.length >= 2) {
        const rowData: {[key: string]: string} = {}
        const rowName = parts[0] // 第一列是行名称

        // 为每个日期创建数据项
        for (let j = 1; j < parts.length && j - 1 < dates.length; j++) {
          const date = dates[j - 1]
          if (date) {
            const value = parts[j] || '-'
            rowData[date] = value
          }
        }

        // 添加行名称
        rowData['项目'] = rowName || '-'

        data.push(rowData)
        } else {
        }
    }
  }

  const result = {
    dates,
    data
  };
  return result;
}
