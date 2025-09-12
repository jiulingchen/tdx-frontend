// 经营信息解析器
import type { BusinessInfo } from './companyProfile'

const EMPTY_BUSINESS: BusinessInfo = { scope: '', main: '', intro: '', history: '' }

/**
 * 判断是否为表格边框线
 * @param line 行内容
 * @returns 是否为边框线
 */
function isBorder(line: string): boolean {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line)
}

/**
 * 标准化标签文本
 * @param s 原始文本
 * @returns 标准化后的文本
 */
function normalizeLabelText(s: string): string {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[│|｜]+|[│|｜]+$/g, '').trim()
}

/**
 * 按竖线分割列，保留空列
 * @param line 行内容
 * @returns 分割后的列数组
 */
function splitColumnsKeepEmpty(line: string): string[] {
  // 同时处理多种竖线符号
  return line.split(/[│｜|]/).map((p) => p.trim())
}

/**
 * 清理单元格内容
 * @param text 原始文本
 * @returns 清理后的文本
 */
function cleanupCell(text: string): string {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[│|｜]+|[│|｜]+$/g, '')  // 修复：同时处理多种竖线符号
    .trim()
}

/**
 * 保留换行符的清理函数
 * @param text 原始文本
 * @returns 清理后的文本
 */
function cleanupPreserveNewlines(text: string): string {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')  // 移除表格边框字符
    .replace(/\r\n/g, '\n')        // 统一换行符为Unix格式
    .replace(/\r/g, '\n')          // 处理Mac格式换行符
    .replace(/[ \t]+\n/g, '\n')    // 移除行尾空格和制表符
    .split(/\n/)                   // 按换行符分割
    .map((line) => {
      // 处理包含竖线的行，保留内容
      const cells = line.split(/[│｜|]/).map((s) => s.replace(/^[│|｜]+|[│|｜]+$/g, '').trim());
      // 过滤空单元格并用空格连接
      return cells.filter((c) => c.length > 0).join(' ');
    })
    .filter((l) => l.length > 0)   // 过滤空行
    .join('')                     // 用空连接，而不是空格，保持原文本连接
    .replace(/\s+/g, ' ')         // 合并多个空格为单个空格
    // 特殊处理"见证"问题，确保"见 证"能正确转换为"见证"
    .replace(/见\s*证/g, '见证')
    .trim();
}

/**
 * 解析经营信息
 * @param section 原始内容
 * @returns 经营信息对象
 */
export function parseBusiness(section: string): BusinessInfo {
  if (!section) return EMPTY_BUSINESS
  
  // 解析经营范围
  let scope = parseScopeSection(section);
  
  // 解析主营业务
  let main = parseMainBusinessSection(section);
  
  // 解析公司简介
  let intro = parseCompanyIntroSection(section);
  
  // 解析历史介绍
  let history = parseHistorySection(section);

  const result = { scope: scope || '', main: main || '', intro, history };
  return result;
}

/**
 * 解析经营范围
 * @param section 原始内容
 * @returns 经营范围文本
 */
function parseScopeSection(section: string): string {
  if (!section) return '';
  
  // 首先尝试直接匹配最常见的格式
  // 针对API数据格式进行精确匹配，使用更准确的正则表达式
  let scopeMatch = section.match(/│经营范围│([\s\S]*?)│\s*[\n\r]/);
  if (scopeMatch && scopeMatch[1]) {
    let scope = scopeMatch[1].trim();
    // 清理结果，只移除特定的竖线符号
    scope = scope.replace(/[│｜|]/g, '').replace(/\s+/g, ' ').trim();
    return scope;
  }
  
  // 尝试另一种常见格式 - 匹配到下一个字段或结束标记
  scopeMatch = section.match(/│经营范围│([\s\S]*?)(?=\s*│[^\s]+\s*│|\s*[├└【])/);
  if (scopeMatch && scopeMatch[1]) {
    let scope = scopeMatch[1].trim();
    // 清理结果
    scope = scope.replace(/[│｜|]/g, '').replace(/\s+/g, ' ').trim();
    return scope;
  }
  
  // 尝试简化格式匹配 - 更宽松的匹配
  scopeMatch = section.match(/经营范围[｜|]\s*([^\n]*)/);
  if (scopeMatch && scopeMatch[1]) {
    let scope = scopeMatch[1].trim();
    // 清理结果
    scope = scope.replace(/[│｜|]/g, '').replace(/\s+/g, ' ').trim();
    return scope;
  }
  
  // 如果直接匹配失败，使用逐行扫描方式
  const lines = section.split(/\r\n|\n/);
  let scopeLines: string[] = [];
  let collecting = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 跳过边框线
    if (isBorder(line)) {
      continue;
    }
    
    // 如果包含经营范围标签，开始收集
    if (line.includes('经营范围')) {
      collecting = true;
      // 尝试从当前行提取内容
      const match = line.match(/经营范围\s*[│｜|]\s*(.*?)(?:\s*[│｜|]|$)/);
      if (match && match[1]) {
        const content = match[1].trim();
        if (content) {
          scopeLines.push(content);
        }
      }
      continue;
    }
    
    // 如果正在收集且行不包含其他标签，则继续收集
    if (collecting) {
      // 如果遇到其他字段标签则停止
      if (line.includes('主营业务') || line.includes('公司简介') || line.includes('历史介绍') || 
          line.includes('【') || line.includes('├') || line.includes('└')) {
        break;
      }
      
      // 提取内容
      let content = line.trim();
      // 如果行包含竖线，提取中间的内容
      if (content.includes('｜') || content.includes('│') || content.includes('|')) {
        const parts = content.split(/[｜│|]/).map(part => part.trim());
        // 通常内容在中间部分
        if (parts.length >= 3) {
          content = parts[1] || parts[2] || '';
        } else if (parts.length === 2) {
          content = parts[1] || '';
        }
      }
      
      if (content) {
        scopeLines.push(content);
      }
    }
  }
  
  // 如果收集到内容，组合成最终结果
  if (scopeLines.length > 0) {
    // 使用更宽松的连接方式
    let scope = scopeLines.join(' ')
      .replace(/[│｜|]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return scope;
  }
  
  return '';
}

/**
 * 解析主营业务
 * @param section 原始内容
 * @returns 主营业务文本
 */
function parseMainBusinessSection(section: string): string {
  // 主营业务：多标签优先，宽松正则次之，表格列兜底，最后通用兜底
  const mainLabelVariants = ['主营业务', '主要业务', '主营产品', '主营业务构成', '主营业务情况', '主要业务情况', '业务范围']
  let main = ''
  for (const lab of mainLabelVariants) {
    main = pickMultilinePreserve(section, lab) || main
    if (main) {
      break
    }
  }
  if (!main) {
    // 修复：更精确地限制匹配范围，确保只匹配主营业务内容，不包含其他部分
    // 修改正则表达式，使其在遇到下一个字段标签时停止匹配
    const m2 = section.match(/主[营要][^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:公司简介|历史介绍|经营范围|发行上市)\s*(?:｜|：|:)|\n\s*\S+\s*[｜│|]|$)/m)
    if (m2) {
      main = cleanupPreserveNewlines(m2[1]);
    }
  }
  if (!main) {
    main = parseMainBusinessFromTable(section);
  }
  if (!main) {
    main = pickMultiline(section, '主营业务');
  }
  
  if (main) {
    // 特殊处理：对于主营业务，我们不添加换行符，保持内容在同一行
    main = main
      .replace(/[|｜│]/g, '')
      .replace(/\s+/g, ' ')
      // 确保"见证"词汇正确处理
      .replace(/见\s*证/g, '见证')
      .trim()
  }
  
  return main || '';
}

/**
 * 解析公司简介
 * @param section 原始内容
 * @returns 公司简介文本
 */
function parseCompanyIntroSection(section: string): string {
  // 公司简介：多标签→宽松正则→表格列兜底→通用兜底，并格式化（保持你当前风格，不强制换行）
  const introLabelVariants = ['公司简介', '公司介绍', '企业简介', '公司简况', '公司总体情况']
  let intro = ''
  for (const lab of introLabelVariants) {
    intro = pickMultilinePreserve(section, lab) || intro
    if (intro) {
      break
    }
  }
  if (!intro) {
    const m3 = section.match(/公司(介绍|简况)[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:历史介绍|经营范围|主营业务|公司沿革|发展历程)\s*(?:｜|：|:)|$)/m)
    if (m3) {
      intro = cleanupPreserveNewlines(m3[2] || m3[1]);
    }
  }
  if (!intro) {
    intro = parseCompanyIntroFromTable(section);
  }
  if (!intro) {
    intro = collectFieldByColumn(section, '公司简介') || pickMultiline(section, '公司简介');
  }
  if (intro) {
    const introOriginal = intro
    intro = intro
      .replace(/[|｜│]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '')
      .replace(/。(?!\n)/g, '。')
      .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
      .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
      .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .replace(/^\s*\d{4}-\d{2}-\d{2}\s*◇[^\n]*\n(?=\s*[\u4e00-\u9fa5A-Za-z0-9])/, '')
      .replace(/\s+\n/g, '')
      .trim()
    if (!intro) intro = introOriginal
  }
  
  return intro || '';
}

/**
 * 解析历史介绍
 * @param section 原始内容
 * @returns 历史介绍文本
 */
function parseHistorySection(section: string): string {
  // 历史介绍：多标签 → 宽松正则 → 表格列兜底 → 通用兜底（轻量清理，不强制换行）
  const historyLabelVariants = ['历史介绍', '公司沿革', '发展历程', '历史沿革', '企业沿革']
  let history = ''
  for (const lab of historyLabelVariants) {
    history = pickMultilinePreserve(section, lab) || history
    if (history) {
      break
    }
  }
  if (!history) {
    const mH = section.match(/(历史介绍|公司沿革|发展历程|历史沿革|企业沿革)[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:公司简介|经营范围|主营业务)\s*(?:｜|：|:)|$)/m)
    if (mH) {
      history = cleanupPreserveNewlines(mH[2] || '');
    }
  }
  if (!history) {
    history = parseHistoryFromTable(section);
  }
  if (!history) {
    history = pickMultiline(section, '历史介绍');
  }
  if (history) {
    const originalHistory = history;
    history = history
      .replace(/[|｜│]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '')
      .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
      .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .trim()
  }
  
  return history || '';
}

/**
 * 按列收集字段内容
 * @param section 原始内容
 * @param label 标签
 * @returns 字段内容
 */
function collectFieldByColumn(section: string, label: string): string {
  const lines = section.split(/\r\n|\n/)
  let captured = ''
  let valueColIndex = -1
  let inCapture = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isBorder(line)) {
      if (inCapture) break
      else continue
    }
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        if (normalizeLabelText(parts[j]) === label) {
          valueColIndex = j + 1
          const val = parts[valueColIndex] || ''
          captured += (captured ? ' ' : '') + cleanupCell(val)
          inCapture = true
          break
        }
      }
    } else {
      // continuation lines: append same column index if exists
      if (valueColIndex >= 0 && valueColIndex < parts.length) {
        const val = parts[valueColIndex] || ''
        if (val) captured += (captured ? ' ' : '') + cleanupCell(val)
      } else {
        break
      }
    }
  }
  return captured.trim()
}

/**
 * 保留多行内容的提取函数
 * @param section 原始内容
 * @param label 标签
 * @returns 提取的内容
 */
function pickMultilinePreserve(section: string, label: string): string {
  // 特殊处理主营业务的跨行数据格式
  if (label === '主营业务') {
    const lines = section.split(/\r\n|\n/);
    let contentLines: string[] = [];
    let mainBusinessFound = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 找到主营业务行
      if (line.includes('主营业务')) {
        mainBusinessFound = true;
        // 使用更准确的分割方式处理多种竖线符号
        const parts = line.split(/[｜│|]/);
        // 主营业务内容通常在索引2的位置（考虑空的第一列）
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      } 
      // 找到续行（第一列为空的行）
      else if (mainBusinessFound && contentLines.length > 0 && line.trim().startsWith('｜') && line.split(/[｜│|]/).length > 2) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 处理另一种续行格式：第一列为空字符串（或只包含空格）
      else if (mainBusinessFound && contentLines.length > 0 && (line.startsWith('｜') || line.startsWith('│') || line.startsWith('|'))) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        // 需要检查parts的长度以及各部分是否为空（考虑空格的情况）
        if (parts.length > 2) {
          // 检查第一列和第二列是否为空或只包含空格
          const firstColEmpty = !parts[0] || parts[0].trim() === '';
          const secondColEmpty = !parts[1] || parts[1].trim() === '';
          
          if (firstColEmpty && secondColEmpty && parts[2]) {
            contentLines.push(parts[2]);
          } else if (parts.length > 1) {
            // 备用方案：取最后一个非空部分
            const lastPart = parts[parts.length - 1];
            if (lastPart && lastPart.trim()) {
              contentLines.push(lastPart);
            }
          }
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 如果已经找到主营业务并且遇到新的标签行，则停止处理
      else if (mainBusinessFound && (
        line.includes('公司简介') || 
        line.includes('历史介绍') || 
        line.includes('经营范围') || 
        line.includes('├') || 
        line.includes('└') ||
        (line.trim().startsWith('｜') && line.includes('证券简称')) ||
        (line.trim().startsWith('｜') && line.includes('相关指数')) ||
        line.match(/^\s*\S+\s*[｜│|]/) // 匹配其他字段标签行
      )) {
        break;
      }
    }
    
    // 合并内容
    if (contentLines.length > 0) {
      let result = contentLines.join(''); // 使用空字符串连接，保持原文本连接
      // 清理特殊字符
      result = result
        .replace(/[|｜│]/g, '')
        .replace(/\s+/g, ' ')
        .replace(/见\s*证/g, '见证')
        .trim();
        
      return result;
    }
  }
  
  // 特殊处理公司简介的跨行数据格式
  if (label === '公司简介' || label === '公司介绍' || label === '企业简介' || label === '公司简况' || label === '公司总体情况') {
    const lines = section.split(/\r\n|\n/);
    let contentLines: string[] = [];
    let introFound = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 找到公司简介行
      if (line.includes(label)) {
        introFound = true;
        // 使用更准确的分割方式处理多种竖线符号
        const parts = line.split(/[｜│|]/);
        // 公司简介内容通常在索引2的位置（考虑空的第一列）
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      } 
      // 找到续行（第一列为空的行）
      else if (introFound && contentLines.length > 0 && line.trim().startsWith('｜') && line.split(/[｜│|]/).length > 2) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 处理另一种续行格式：第一列为空字符串（或只包含空格）
      else if (introFound && contentLines.length > 0 && (line.startsWith('｜') || line.startsWith('│') || line.startsWith('|'))) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        // 需要检查parts的长度以及各部分是否为空（考虑空格的情况）
        if (parts.length > 2) {
          // 检查第一列和第二列是否为空或只包含空格
          const firstColEmpty = !parts[0] || parts[0].trim() === '';
          const secondColEmpty = !parts[1] || parts[1].trim() === '';
          
          if (firstColEmpty && secondColEmpty && parts[2]) {
            contentLines.push(parts[2]);
          } else if (parts.length > 1) {
            // 备用方案：取最后一个非空部分
            const lastPart = parts[parts.length - 1];
            if (lastPart && lastPart.trim()) {
              contentLines.push(lastPart);
            }
          }
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 如果已经找到公司简介并且遇到新的标签行，则停止处理
      else if (introFound && (
        line.includes('历史介绍') || 
        line.includes('经营范围') || 
        line.includes('主营业务') || 
        line.includes('├') || 
        line.includes('└') ||
        (line.trim().startsWith('｜') && line.includes('证券简称')) ||
        (line.trim().startsWith('｜') && line.includes('相关指数')) ||
        line.match(/^\s*\S+\s*[｜│|]/) // 匹配其他字段标签行
      )) {
        break;
      }
    }
    
    // 合并内容
    if (contentLines.length > 0) {
      let result = contentLines.join(''); // 使用空字符串连接，保持原文本连接
      // 清理特殊字符
      result = result
        .replace(/[|｜│]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
        
      return result;
    }
  }
  
  // 特殊处理历史介绍的跨行数据格式
  if (label === '历史介绍' || label === '公司沿革' || label === '发展历程' || label === '历史沿革' || label === '企业沿革') {
    const lines = section.split(/\r\n|\n/);
    let contentLines: string[] = [];
    let historyFound = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 找到历史介绍行
      if (line.includes(label)) {
        historyFound = true;
        // 使用更准确的分割方式处理多种竖线符号
        const parts = line.split(/[｜│|]/);
        // 历史介绍内容通常在索引2的位置（考虑空的第一列）
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      } 
      // 找到续行（第一列为空的行）
      else if (historyFound && contentLines.length > 0 && line.trim().startsWith('｜') && line.split(/[｜│|]/).length > 2) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        if (parts.length > 2) {
          contentLines.push(parts[2]);
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 处理另一种续行格式：第一列为空字符串（或只包含空格）
      else if (historyFound && contentLines.length > 0 && (line.startsWith('｜') || line.startsWith('│') || line.startsWith('|'))) {
        const parts = line.split(/[｜│|]/);
        // 续行内容通常在索引2的位置
        // 需要检查parts的长度以及各部分是否为空（考虑空格的情况）
        if (parts.length > 2) {
          // 检查第一列和第二列是否为空或只包含空格
          const firstColEmpty = !parts[0] || parts[0].trim() === '';
          const secondColEmpty = !parts[1] || parts[1].trim() === '';
          
          if (firstColEmpty && secondColEmpty && parts[2]) {
            contentLines.push(parts[2]);
          } else if (parts.length > 1) {
            // 备用方案：取最后一个非空部分
            const lastPart = parts[parts.length - 1];
            if (lastPart && lastPart.trim()) {
              contentLines.push(lastPart);
            }
          }
        } else if (parts.length > 1) {
          // 备用方案：取最后一个非空部分
          const lastPart = parts[parts.length - 1];
          if (lastPart && lastPart.trim()) {
            contentLines.push(lastPart);
          }
        }
      }
      // 如果已经找到历史介绍并且遇到新的标签行，则停止处理
      else if (historyFound && (
        line.includes('公司简介') || 
        line.includes('经营范围') || 
        line.includes('主营业务') || 
        line.includes('├') || 
        line.includes('└') ||
        (line.trim().startsWith('｜') && line.includes('证券简称')) ||
        (line.trim().startsWith('｜') && line.includes('相关指数')) ||
        line.match(/^\s*\S+\s*[｜│|]/) // 匹配其他字段标签行
      )) {
        break;
      }
    }
    
    // 合并内容
    if (contentLines.length > 0) {
      let result = contentLines.join(''); // 使用空字符串连接，保持原文本连接
      // 清理特殊字符
      result = result
        .replace(/[|｜│]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
        
      return result;
    }
  }
  
  // 对于其他字段，使用改进的正则表达式来处理跨多行的数据
  // 使用更宽松的正则表达式匹配多种竖线符号，并能处理跨多行的数据
  // 改进正则表达式以更好地处理跨行数据
  const re = new RegExp(`${label}\\s*[│｜|]\\s*([\\s\\S]*?)(?=\\n\\s*[├└【]|\\n\\s*\\S+\\s*[│｜|]|\\n\\s*[│｜|]\\s*\\S+|\\n\\s*\\S+\\s*[：:]|\\n\\s*\\S+\\s*$|$)`, 'm');
  const m = section.match(re);
  
  if (m) {
    const result = cleanupPreserveNewlines(m[1]);
    return result;
  }
  
  // 备用方法：逐行扫描，专门处理跨多行的数据
  const lines = section.split(/\r\n|\n/);
  let collecting = false;
  let contentLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 如果包含标签，开始收集
    if (line.includes(label)) {
      collecting = true;
      // 尝试从当前行提取内容
      const match = line.match(new RegExp(`${label}\\s*[│｜|]\\s*(.*?)(?:\\s*[│｜|]|$)`));
      if (match && match[1]) {
        const content = match[1].trim();
        if (content) {
          contentLines.push(content);
        }
      }
      continue;
    }
    
    // 如果正在收集且行不包含其他标签，则继续收集
    if (collecting) {
      // 如果遇到其他字段标签或边框则停止
      if (line.includes('├') || line.includes('└') || line.includes('【') || 
          line.match(/^\s*\S+\s*[│｜|]/) || line.includes('公司简介') || 
          line.includes('经营范围') || line.includes('历史介绍') || 
          line.includes('主营业务')) {
        break;
      }
      
      // 提取内容，特别处理跨行数据
      let content = line.trim();
      // 如果行包含竖线，提取中间的内容
      if (content.includes('｜') || content.includes('│') || content.includes('|')) {
        const parts = content.split(/[｜│|]/).map(part => part.trim());
        // 对于跨行数据，通常第二列是空的，内容在第三列
        if (parts.length >= 3 && parts[0] === '' && parts[1] === '') {
          // 这是续行：第一列和第二列为空，内容在第三列
          content = parts[2] || '';
        } else if (parts.length >= 3 && parts[0] === '│' && parts[1] === '') {
          // 处理另一种续行格式
          content = parts[2] || '';
        } else if (parts.length >= 2) {
          // 普通情况：取第二列或最后一列
          content = parts[1] || parts[parts.length - 1] || '';
        }
      }
      
      if (content && !content.includes('├') && !content.includes('└')) {
        contentLines.push(content);
      }
    }
  }
  
  if (contentLines.length > 0) {
    const result = contentLines.join('')  // 使用空连接而不是空格，保持原文本连接
      .replace(/[│｜|]/g, '')
      .replace(/\s+/g, ' ')
      // 特殊处理"见证"问题
      .replace(/见\s*证/g, '见证')
      .trim();
    return result;
  }
  
  return '';
}

/**
 * 提取多行内容
 * @param section 原始内容
 * @param label 标签
 * @returns 提取的内容
 */
function pickMultiline(section: string, label: string): string {
  // 修复：使用更通用的正则表达式匹配多种竖线符号
  const re = new RegExp(`${label}\\s*[│｜|]([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*[│｜|]|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

/**
 * 收集后续行内容
 * @param section 原始内容
 * @param label 标签
 * @returns 收集的内容
 */
function collectFollowingLines(section: string, label: string): string {
  const lines = section.split(/\n/)
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]
    if (normalizeLabelText(ln).includes(label)) {
      start = i
      break
    }
  }
  if (start === -1) return ''
  const acc: string[] = []
  for (let i = start + 1; i < lines.length; i++) {
    const ln = lines[i]
    if (isBorder(ln)) break
    // 修复：使用更通用的正则表达式匹配多种竖线符号
    if (/^\s*\S+\s*[│｜|]/.test(ln)) {
      // likely next label row begins, stop
      const head = normalizeLabelText(ln.split(/[│｜|]/, 1)[0] || '')
      if (head && head !== label) break
    }
    const cleaned = cleanupPreserveNewlines(ln)
    if (cleaned) acc.push(cleaned)
  }
  return acc.join('\n').trim()
}

/**
 * 从表格中解析主营业务
 * @param section 原始内容
 * @returns 主营业务文本
 */
function parseMainBusinessFromTable(section: string): string {
  // 1) 预处理：统一换行，保留原文
  const text = section.replace(/\r\n/g, '\n')

  // 2) 切行，并准备辅助判断
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  // 3) 定位"主营业务"这一行以及其值列索引（label列后一列）
  let capturing = false
  let valueCol = -1
  let acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
    const cols = splitColsKeepEmpty(raw)

    // 命中"主营业务"标签行：确定值列
    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        if (normLabel(cols[j]) === '主营业务') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    // 处于采集中：遇到边框则结束；否则从相同列（或最后一列）续接文字
    if (isBorder(raw)) break

    // 改进逻辑以更好地处理跨行数据
    // 特别处理跨行情况：如果当前行的第一列为空（或只包含空格），第二列也为空（或只包含空格），说明是续行
    if (cols.length >= 3) {
      const firstColEmpty = !cols[0] || cols[0].trim() === '';
      const secondColEmpty = !cols[1] || cols[1].trim() === '';
      
      if (firstColEmpty && secondColEmpty) {
        // 这是续行：第一列和第二列为空，内容在第三列
        const continuation = cols[2] || '';
        if (continuation && !isBorder(raw)) acc.push(continuation);
      } else if (cols.length >= 3 && cols[0] === '│' && secondColEmpty) {
        // 处理另一种续行格式
        const continuation = cols[2] || '';
        if (continuation && !isBorder(raw)) acc.push(continuation);
      } else {
        // 普通情况
        const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '');
        if (next && !isBorder(raw)) acc.push(next);
      }
    } else {
      // 普通情况
      const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '');
      if (next && !isBorder(raw)) acc.push(next);
    }
    
    // 如果遇到其他字段标签则停止
    if (raw.includes('公司简介') || raw.includes('经营范围') || raw.includes('历史介绍')) {
      break;
    }
  }

  // 4) 合并清洗（去竖线碎片、合并空格），然后按"；/。"断行
  let out = acc.join('')  // 使用空连接而不是空格，保持原文本连接
  out = out
    .replace(/[|｜│]/g, '')
    .replace(/\s+/g, ' ')
    // 特殊处理"见证"问题
    .replace(/见\s*证/g, '见证')
    .trim()

  if (!out) return ''

  // 分句换行：中文分号/句号后换行，去掉多余空白行
  out = out
    .replace(/；\s*/g, '；\n')
    .replace(/。\s*/g, '。\n')
    .replace(/\n{2,}/g, '\n')
    .trim()

  return out
}

/**
 * 从表格中解析公司简介
 * @param section 原始内容
 * @returns 公司简介文本
 */
function parseCompanyIntroFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
    const cols = splitColsKeepEmpty(raw)

    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        const label = normLabel(cols[j])
        if (label === '公司简介' || label === '公司介绍' || label === '公司总体情况') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    // 处理续行：如果当前行的第一列和第二列为空（或只包含空格），说明是续行
    if (cols.length >= 3) {
      const firstColEmpty = !cols[0] || cols[0].trim() === '';
      const secondColEmpty = !cols[1] || cols[1].trim() === '';
      
      if (firstColEmpty && secondColEmpty) {
        // 这是续行：第一列和第二列为空，内容在第三列
        const continuation = cols[2] || '';
        if (continuation && !isBorder(raw)) acc.push(continuation);
        continue;
      }
    }

    // 如果遇到边框或其他字段标签则停止
    if (isBorder(raw) || raw.includes('主营业务') || raw.includes('经营范围') || raw.includes('历史介绍')) {
      break;
    }

    const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
    if (next) acc.push(next)
  }

  let out = acc.join(' ')
  out = out
    .replace(/[|｜]/g, '')
    .replace(/\s+/g, ' ')
    // 移除中文字符之间的意外空格
    .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
    // 移除中英文/数字之间的意外空格
    .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
    .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
    .replace(/<br\s*\/?>(\s*)/gi, '')
    .replace(/。(?!\n)/g, '。')
    .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
    .replace(/\n{2,}/g, '')
    .trim()

  return out
}

/**
 * 从表格中解析历史介绍
 * @param section 原始内容
 * @returns 历史介绍文本
 */
function parseHistoryFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
    const cols = splitColumnsKeepEmpty(raw)

    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        const label = normLabel(cols[j])
        if (label === '历史介绍' || label === '公司沿革' || label === '发展历程' || label === '历史沿革' || label === '企业沿革') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    if (isBorder(raw)) break
    const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
    if (next) acc.push(next)
  }

  let out = acc.join(' ')
  out = out
    .replace(/[|｜]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/<br\s*\/?>(\s*)/gi, '')
    // 修复中文断词与中英文之间的意外空格
    .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
    .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
    .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
    .trim()

  return out
}