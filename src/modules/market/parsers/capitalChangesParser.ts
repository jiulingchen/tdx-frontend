/**
 * 股本变化数据解析器
 * 负责解析【2.股本变化】部分的数据
 */

export interface CapitalChangesData {
  data: Array<{
    date: string
    totalShares: string
    circulatingShares: string
    restrictedShares: string
    changeReason: string
  }>
}

/**
 * 解析股本变化部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股本变化数据
 */
export const parseChangesSection = (content: string): CapitalChangesData => {
  console.log('开始解析股本变化部分');
  console.log('内容长度:', content.length);
  console.log('内容前1000字符:', content.substring(0, 1000));
  
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // 查找【2.股本变化】部分
  console.log('查找【2.股本变化】部分...');
  console.log('内容中包含【2.股本变化】:', normalizedContent.includes('【2.股本变化】'));
  console.log('内容中包含【3.限售流通】:', normalizedContent.includes('【3.限售流通】'));
  
  // 尝试多种匹配方式
  let changesMatch = normalizedContent.match(/【2\.股本变化】\n([\s\S]*?)(?=\n【3\.限售流通】)/);
  console.log('正则匹配结果1:', changesMatch);
  
  if (!changesMatch) {
    // 尝试其他匹配方式
    changesMatch = normalizedContent.match(/【2\.股本变化】([\s\S]*?)(?=【3\.限售流通】)/);
    console.log('正则匹配结果2:', changesMatch);
  }
  
  if (!changesMatch) {
    // 尝试更宽松的匹配
    changesMatch = normalizedContent.match(/【2\.股本变化】([\s\S]*?)(?=\n【3\.|$)/);
    console.log('正则匹配结果3:', changesMatch);
  }
  
  let sectionContent = '';
  if (changesMatch && changesMatch[1]) {
    sectionContent = changesMatch[1];
    console.log('找到股本变化部分内容');
  } else {
    console.log('未找到【2.股本变化】部分');
    console.log('尝试查找所有包含"股本变化"的内容:');
    const allMatches = normalizedContent.match(/【.*股本变化.*】/g);
    console.log('所有股本变化相关匹配:', allMatches);
    return { data: [] };
  }
  
  console.log('股本变化部分内容:', sectionContent);
  
  // 按行分割
  const lines = sectionContent.split('\n');
  console.log('总行数:', lines.length);
  
  // 找到表头行
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line && line.includes('变更日期') && line.includes('总股本')) {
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
    if (line.includes('｜') && !line.includes('变更日期') && !line.includes('总股本') && !line.includes('流通A股')) {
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
          date: clean(parts[0] || ''),
          totalShares: clean(parts[1] || ''),
          circulatingShares: clean(parts[2] || ''),
          restrictedShares: clean(parts[3] || ''),
          changeReason: clean(parts.slice(4).join(' '))
        };
        
        data.push(parsedRow);
        
        console.log('解析的数据行:', parsedRow);
      } else {
        console.log('数据行字段不足，跳过:', parts);
      }
    } else {
      // 可能是跨行的变更原因，检查下一行
      let changeReason = line.trim();
      let nextIndex = i + 1;
      
      // 查找下一行数据
      while (nextIndex < dataLines.length) {
        const nextLine = dataLines[nextIndex];
        console.log('检查下一行:', nextLine);
        
        // 跳过分隔线
        if (nextLine && (nextLine.includes('├') || nextLine.includes('└') || nextLine.includes('┌') || nextLine.includes('┤') || nextLine.includes('┘') || nextLine.includes('┐'))) {
          nextIndex++;
          continue;
        }
        
        if (nextLine && nextLine.includes('｜') && !nextLine.includes('变更日期')) {
          // 找到包含｜的数据行，解析数据
          const parts = nextLine.split('｜').map(part => part.trim()).filter(part => part);
          console.log('分割后的部分:', parts);
          
          if (parts.length >= 4) {
            // 检查第一个部分是否也是变更原因的一部分
            let finalChangeReason = changeReason;
            if (parts[0] && !parts[0].match(/^\d{4}-\d{2}-\d{2}$/) && !parts[0].match(/^\d+\.?\d*万?$/) && !parts[0].includes('股改限售流通')) {
              // 第一个部分不是日期或数字，可能是变更原因的延续
              finalChangeReason += parts[0];
              // 重新解析，跳过第一个部分
              const newParts = parts.slice(1);
              if (newParts.length >= 4) {
                // 清理特殊字符
                const clean = (str: string) => {
                  return str
                    .replace(/\uE000/g, '')
                    .replace(/[\u2000-\u206F\u2E00-\u2E7F\uFFF0-\uFFFF]/g, '')
                    .replace(/\s+/g, ' ')
                    .trim() || '-';
                };
                
                data.push({
                  date: clean(newParts[0] || ''),
                  totalShares: clean(newParts[1] || ''),
                  circulatingShares: clean(newParts[2] || ''),
                  restrictedShares: clean(newParts[3] || ''),
                  changeReason: clean(finalChangeReason)
                });
                
                console.log('解析的数据行:', {
                  date: clean(newParts[0] || ''),
                  totalShares: clean(newParts[1] || ''),
                  circulatingShares: clean(newParts[2] || ''),
                  restrictedShares: clean(newParts[3] || ''),
                  changeReason: clean(finalChangeReason)
                });
              }
            } else {
              // 第一个部分是日期，正常解析
              // 清理特殊字符
              const clean = (str: string) => {
                return str
                  .replace(/\uE000/g, '')
                  .replace(/[\u2000-\u206F\u2E00-\u2E7F\uFFF0-\uFFFF]/g, '')
                  .replace(/\s+/g, ' ')
                  .trim() || '-';
              };
              
              data.push({
                date: clean(parts[0] || ''),
                totalShares: clean(parts[1] || ''),
                circulatingShares: clean(parts[2] || ''),
                restrictedShares: clean(parts[3] || ''),
                changeReason: clean(changeReason)
              });
              
              console.log('解析的数据行:', {
                date: clean(parts[0] || ''),
                totalShares: clean(parts[1] || ''),
                circulatingShares: clean(parts[2] || ''),
                restrictedShares: clean(parts[3] || ''),
                changeReason: clean(changeReason)
              });
            }
          }
          i = nextIndex;
          break;
        } else if (nextLine?.trim()) {
          // 继续累积变更原因
          changeReason += nextLine.trim();
          nextIndex++;
        } else {
          break;
        }
      }
    }
    
    i++;
  }
  
  console.log('股本变化解析结果:', data);
  return { data };
}
