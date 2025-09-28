/**
 * 限售流通数据解析器
 * 负责解析【3.限售流通】部分的数据
 */

export interface RestrictedCirculationData {
  data: Array<{
    shareholder: string
    releaseDate: string
    newlyAvailable: string
    restrictionType: string
    restrictionReason: string
  }>
}

/**
 * 解析限售流通部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的限售流通数据
 */
export const parseRestrictedSection = (content: string): RestrictedCirculationData => {
  console.log('开始解析限售流通部分');
  console.log('内容长度:', content.length);
  console.log('内容前1000字符:', content.substring(0, 1000));
  
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // 查找【3.限售流通】部分
  console.log('查找【3.限售流通】部分...');
  console.log('内容中包含【3.限售流通】:', normalizedContent.includes('【3.限售流通】'));
  console.log('内容中包含【4.股权激励】:', normalizedContent.includes('【4.股权激励】'));
  
  // 尝试多种匹配方式
  let restrictedMatch = normalizedContent.match(/【3\.限售流通】\n([\s\S]*?)(?=\n【4\.股权激励】)/);
  console.log('正则匹配结果1:', restrictedMatch);
  
  if (!restrictedMatch) {
    // 尝试其他匹配方式
    restrictedMatch = normalizedContent.match(/【3\.限售流通】([\s\S]*?)(?=【4\.股权激励】)/);
    console.log('正则匹配结果2:', restrictedMatch);
  }
  
  if (!restrictedMatch) {
    // 尝试更宽松的匹配
    restrictedMatch = normalizedContent.match(/【3\.限售流通】([\s\S]*?)(?=\n【4\.|$)/);
    console.log('正则匹配结果3:', restrictedMatch);
  }
  
  let sectionContent = '';
  if (restrictedMatch && restrictedMatch[1]) {
    sectionContent = restrictedMatch[1];
    console.log('找到限售流通部分内容');
  } else {
    console.log('未找到【3.限售流通】部分');
    console.log('尝试查找所有包含"限售"的内容:');
    const allMatches = normalizedContent.match(/【.*限售.*】/g);
    console.log('所有限售相关匹配:', allMatches);
    return { data: [] };
  }
  
  console.log('限售流通部分内容:', sectionContent);
  
  // 按行分割
  const lines = sectionContent.split('\n');
  console.log('总行数:', lines.length);
  
  // 找到表头行
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line && line.includes('股东名称') && line.includes('流通日期')) {
      headerIndex = i;
      console.log('找到表头行，索引:', i, '内容:', line);
      break;
    }
  }
  
  if (headerIndex === -1) {
    console.log('未找到表头行');
    return { data: [] };
  }
  
  // 从表头行之后开始解析数据
  const dataLines = lines.slice(headerIndex + 1);
  console.log('数据行数:', dataLines.length);
  console.log('数据行内容:');
  dataLines.forEach((line, index) => {
    console.log(`  ${index}: "${line}"`);
  });
  
  const data = [];
  let i = 0;
  
  while (i < dataLines.length) {
    const line = dataLines[i];
    
    if (!line?.trim()) {
      i++;
      continue;
    }
    
    // 跳过分隔线
    if (line.includes('├') || line.includes('└') || line.includes('┌') || line.includes('┤') || line.includes('┘') || line.includes('┐')) {
      i++;
      continue;
    }
    
    // 检查是否是数据行（包含｜字符且不是表头）
    if (line.includes('｜') && !line.includes('股东名称') && !line.includes('流通日期') && !line.includes('新增可售股数')) {
      console.log(`\n处理数据行 ${i}:`, line);
      
      // 按｜分割行
      const parts = line.split('｜').map(part => part.trim()).filter(part => part);
      console.log('分割后的部分:', parts);
      
      if (parts.length >= 4) {
        // 清理特殊字符
        const clean = (str: string) => {
          return str
            .replace(/\uE000/g, '')
            .replace(/[\u2000-\u206F\u2E00-\u2E7F\uFFF0-\uFFFF]/g, '')
            .replace(/\s+/g, ' ')
            .trim() || '-';
        };
        
        const parsedRow = {
          shareholder: clean(parts[0] || ''),
          releaseDate: clean(parts[1] || ''),
          newlyAvailable: clean(parts[2] || ''),
          restrictionType: clean(parts[3] || ''),
          restrictionReason: clean(parts.slice(4).join(' '))
        };
        
        data.push(parsedRow);
        
        console.log('解析的数据行:', parsedRow);
      } else {
        console.log('数据行字段不足，跳过:', parts);
      }
    }
    
    i++;
  }
  
  console.log('限售流通解析结果:', data);
  return { data };
}
