/**
 * 股东研究数据解析器
 */

import type { ShareholdersData, ShareholderInfo } from '../types/shareholdersTypes';

/**
 * 解析股东研究数据
 * @param content 原始内容
 * @returns 解析后的股东数据
 */
export function parseShareholdersData(content: string): ShareholdersData | null {
  if (!content || typeof content !== 'string') {
    return null;
  }

  try {
    // 清理内容，移除多余的空白字符
    const cleanContent = content.trim().replace(/\s+/g, ' ');
    
    // 查找股东信息表格
    const shareholders = parseShareholdersTable(cleanContent);
    
    if (shareholders.length === 0) {
      return null;
    }

    // 提取总股本和流通股本信息
    const { totalShares, circulatingShares } = extractShareInfo(cleanContent);
    
    // 提取更新日期
    const updateDate = extractUpdateDate(cleanContent);

    return {
      shareholders,
      totalShares,
      circulatingShares,
      updateDate
    };
  } catch (error) {
    console.error('解析股东研究数据失败:', error);
    return null;
  }
}

/**
 * 解析股东信息表格
 * @param content 内容
 * @returns 股东信息列表
 */
function parseShareholdersTable(content: string): ShareholderInfo[] {
  const shareholders: ShareholderInfo[] = [];
  
  // 查找表格数据，支持多种格式
  const tablePatterns = [
    // 标准表格格式
    /股东名称[：:]\s*([^，,；;]+)[，,；;]\s*持股数量[：:]\s*([^，,；;]+)[，,；;]\s*持股比例[：:]\s*([^，,；;]+)/g,
    // 分行格式
    /股东名称[：:]\s*([^\n]+)\n.*?持股数量[：:]\s*([^\n]+)\n.*?持股比例[：:]\s*([^\n]+)/g,
    // 列表格式
    /(\d+\.\s*)?([^：:]+)[：:]\s*持股数量[：:]\s*([^，,；;\n]+)[，,；;\n]\s*持股比例[：:]\s*([^，,；;\n]+)/g
  ];

  for (const pattern of tablePatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const shareholder = parseShareholderInfo(match);
      if (shareholder) {
        shareholders.push(shareholder);
      }
    }
    
    if (shareholders.length > 0) {
      break; // 找到数据就停止
    }
  }

  // 如果没有找到标准格式，尝试解析简单列表
  if (shareholders.length === 0) {
    const simpleList = parseSimpleShareholderList(content);
    shareholders.push(...simpleList);
  }

  return shareholders;
}

/**
 * 解析单个股东信息
 * @param match 正则匹配结果
 * @returns 股东信息
 */
function parseShareholderInfo(match: RegExpExecArray): ShareholderInfo | null {
  try {
    const name = match[1]?.trim() || match[2]?.trim() || '';
    const shares = match[2]?.trim() || match[3]?.trim() || '';
    const ratio = match[3]?.trim() || match[4]?.trim() || '';

    if (!name || !shares || !ratio) {
      return null;
    }

    // 解析持股类型
    const type = extractShareholderType(name);
    
    // 解析变动信息
    const { change, changeAmount, changeRatio } = extractChangeInfo(shares, ratio);

    return {
      name: cleanShareholderName(name),
      shares: cleanNumberValue(shares),
      ratio: cleanNumberValue(ratio),
      type,
      change,
      changeAmount,
      changeRatio
    };
  } catch (error) {
    console.error('解析股东信息失败:', error);
    return null;
  }
}

/**
 * 解析简单股东列表
 * @param content 内容
 * @returns 股东信息列表
 */
function parseSimpleShareholderList(content: string): ShareholderInfo[] {
  const shareholders: ShareholderInfo[] = [];
  
  // 查找包含股东信息的行
  const lines = content.split('\n');
  
  for (const line of lines) {
    // 匹配包含股东名称和持股信息的行
    const match = line.match(/([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/);
    if (match) {
      const name = match[1]?.trim();
      const shares = match[2]?.trim();
      const ratio = match[3]?.trim();
      
      if (name && shares && ratio && 
          (shares.includes('股') || shares.includes('%') || /[\d,，.]+/.test(shares))) {
        
        const type = extractShareholderType(name);
        const { change, changeAmount, changeRatio } = extractChangeInfo(shares, ratio);
        
        shareholders.push({
          name: cleanShareholderName(name),
          shares: cleanNumberValue(shares),
          ratio: cleanNumberValue(ratio),
          type,
          change,
          changeAmount,
          changeRatio
        });
      }
    }
  }
  
  return shareholders;
}

/**
 * 提取股东类型
 * @param name 股东名称
 * @returns 股东类型
 */
function extractShareholderType(name: string): string {
  if (name.includes('机构') || name.includes('基金') || name.includes('保险') || 
      name.includes('银行') || name.includes('信托') || name.includes('券商')) {
    return '机构股东';
  } else if (name.includes('个人') || name.includes('自然人')) {
    return '个人股东';
  } else if (name.includes('控股') || name.includes('集团') || name.includes('公司')) {
    return '法人股东';
  } else {
    return '其他';
  }
}

/**
 * 提取变动信息
 * @param shares 持股数量
 * @param ratio 持股比例
 * @returns 变动信息
 */
function extractChangeInfo(shares: string, ratio: string): {
  change: string;
  changeAmount: string;
  changeRatio: string;
} {
  // 查找变动标识
  const changePattern = /([+-]?[\d,，.]+)/g;
  const changes = [...shares.matchAll(changePattern), ...ratio.matchAll(changePattern)];
  
  let change = '--';
  let changeAmount = '--';
  let changeRatio = '--';
  
  if (changes.length > 0) {
    const firstChange = changes[0][1];
    if (firstChange.startsWith('+') || firstChange.startsWith('-')) {
      change = firstChange.startsWith('+') ? '增持' : '减持';
      changeAmount = firstChange;
      changeRatio = changes[1]?.[1] || '--';
    }
  }
  
  return { change, changeAmount, changeRatio };
}

/**
 * 清理股东名称
 * @param name 原始名称
 * @returns 清理后的名称
 */
function cleanShareholderName(name: string): string {
  return name
    .replace(/^\d+\.\s*/, '') // 移除序号
    .replace(/[（(].*?[）)]/g, '') // 移除括号内容
    .replace(/\s+/g, ' ') // 合并空格
    .trim();
}

/**
 * 清理数值
 * @param value 原始值
 * @returns 清理后的值
 */
function cleanNumberValue(value: string): string {
  return value
    .replace(/[，,]/g, '') // 移除中文逗号
    .replace(/\s+/g, '') // 移除空格
    .trim();
}

/**
 * 提取股本信息
 * @param content 内容
 * @returns 股本信息
 */
function extractShareInfo(content: string): {
  totalShares: string;
  circulatingShares: string;
} {
  let totalShares = '--';
  let circulatingShares = '--';
  
  // 查找总股本
  const totalMatch = content.match(/总股本[：:]\s*([^，,；;\n]+)/);
  if (totalMatch) {
    totalShares = cleanNumberValue(totalMatch[1]);
  }
  
  // 查找流通股本
  const circulatingMatch = content.match(/流通股本[：:]\s*([^，,；;\n]+)/);
  if (circulatingMatch) {
    circulatingShares = cleanNumberValue(circulatingMatch[1]);
  }
  
  return { totalShares, circulatingShares };
}

/**
 * 提取更新日期
 * @param content 内容
 * @returns 更新日期
 */
function extractUpdateDate(content: string): string {
  // 查找日期格式
  const datePatterns = [
    /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/,
    /(\d{4}\/\d{1,2}\/\d{1,2})/,
    /(\d{4}-\d{1,2}-\d{1,2})/
  ];
  
  for (const pattern of datePatterns) {
    const match = content.match(pattern);
    if (match) {
      return match[1].replace(/[年月日]/g, '-').replace(/\/-/g, '-');
    }
  }
  
  return '--';
}
