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
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 查找【3.限售流通】部分

  // 尝试多种匹配方式
  let restrictedMatch = normalizedContent.match(/【3\.限售流通】\n([\s\S]*?)(?=\n【4\.股权激励】)/);
  if (!restrictedMatch) {
    // 尝试其他匹配方式
    restrictedMatch = normalizedContent.match(/【3\.限售流通】([\s\S]*?)(?=【4\.股权激励】)/);
    }

  if (!restrictedMatch) {
    // 尝试更宽松的匹配
    restrictedMatch = normalizedContent.match(/【3\.限售流通】([\s\S]*?)(?=\n【4\.|$)/);
    }

  let sectionContent = '';
  if (restrictedMatch && restrictedMatch[1]) {
    sectionContent = restrictedMatch[1];
    } else {
    const allMatches = normalizedContent.match(/【.*限售.*】/g);
    return { data: [] };
  }

  // 按行分割
  const lines = sectionContent.split('\n');
  // 找到表头行
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line && line.includes('股东名称') && line.includes('流通日期')) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) {
    return { data: [] };
  }

  // 从表头行之后开始解析数据
  const dataLines = lines.slice(headerIndex + 1);
  dataLines.forEach((line, index) => {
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
      // 按｜分割行
      const parts = line.split('｜').map(part => part.trim()).filter(part => part);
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

        } else {
        }
    }

    i++;
  }

  return { data };
}
