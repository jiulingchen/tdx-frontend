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
  console.log('开始解析股本结构部分');
  console.log('内容长度:', content.length);
  console.log('内容前1000字符:', content.substring(0, 1000));
  
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // 查找【1.股本结构】部分
  console.log('查找【1.股本结构】部分...');
  console.log('内容中包含【1.股本结构】:', normalizedContent.includes('【1.股本结构】'));
  console.log('内容中包含【2.股本变化】:', normalizedContent.includes('【2.股本变化】'));
  
  // 尝试多种匹配方式
  let structureMatch = normalizedContent.match(/【1\.股本结构】\n([\s\S]*?)(?=\n【2\.股本变化】)/);
  console.log('正则匹配结果1:', structureMatch);
  
  if (!structureMatch) {
    // 尝试其他匹配方式
    structureMatch = normalizedContent.match(/【1\.股本结构】([\s\S]*?)(?=【2\.股本变化】)/);
    console.log('正则匹配结果2:', structureMatch);
  }
  
  if (!structureMatch) {
    // 尝试更宽松的匹配
    structureMatch = normalizedContent.match(/【1\.股本结构】([\s\S]*?)(?=\n【2\.|$)/);
    console.log('正则匹配结果3:', structureMatch);
  }
  
  let sectionContent = '';
  if (structureMatch && structureMatch[1]) {
    sectionContent = structureMatch[1];
    console.log('找到股本结构部分内容');
  } else {
    console.log('未找到【1.股本结构】部分');
    console.log('尝试查找所有包含"股本结构"的内容:');
    const allMatches = normalizedContent.match(/【.*股本结构.*】/g);
    console.log('所有股本结构相关匹配:', allMatches);
    return null;
  }
  
  console.log('股本结构部分内容:', sectionContent);
  
  // 检查是否有数据
  if (sectionContent.includes('暂无数据')) {
    console.log('股本结构部分包含"暂无数据"');
    return {
      dates: [],
      data: []
    }
  }

  const result = parseStructureContent(sectionContent);
  console.log('股本结构解析结果:', result);
  return result;
}

/**
 * 解析股本结构内容
 * @param content 股本结构部分的内容
 * @returns 解析后的股本结构数据
 */
const parseStructureContent = (content: string): CapitalStructureData => {
  console.log('开始解析股本结构内容');
  console.log('内容长度:', content.length);
  console.log('内容:', content);
  
  const lines = content.split('\n').filter(line => line.trim())
  console.log('总行数:', lines.length);
  console.log('所有行:');
  lines.forEach((line, index) => {
    console.log(`  ${index}: "${line}"`);
  });
  
  // 查找表头行（包含日期信息的行）
  let headerIndex = -1
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line && line.includes('｜') && line.includes('2025-06-30')) {
      headerIndex = i
      console.log('找到表头行，索引:', i, '内容:', line);
      break
    }
  }

  if (headerIndex === -1) {
    console.log('未找到表头行');
    return {
      dates: [],
      data: []
    }
  }
  
  const headerLine = lines[headerIndex]
  if (!headerLine) {
    console.log('表头行为空');
    return {
      dates: [],
      data: []
    }
  }
  
  // 按｜分割表头，提取日期
  const headerParts = headerLine.split('｜').map(part => part.trim()).filter(part => part)
  console.log('表头部分:', headerParts);
  
  // 提取日期列（跳过第一列"单位(股)"）
  const dates = headerParts.slice(1)
  console.log('提取的日期:', dates);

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
      console.log(`处理数据行 ${i}:`, line, '分割后:', parts);
      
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
        console.log('解析的数据行:', rowData);
      } else {
        console.log('数据行字段不足，跳过:', parts);
      }
    }
  }

  const result = {
    dates,
    data
  };
  console.log('股本结构内容解析结果:', result);
  return result;
}
