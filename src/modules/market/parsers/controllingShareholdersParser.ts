/**
 * 控股股东与实际控制人数据解析器
 */

import type { ControllingShareholdersData, ControllingShareholder, ActualController, ControlStructure } from '../types/controllingShareholdersTypes';

/**
 * 解析控股股东与实际控制人数据
 * @param content 原始内容
 * @returns 解析后的控股股东数据
 */
export function parseControllingShareholdersData(content: string): ControllingShareholdersData | null {
  if (!content || typeof content !== 'string') {
    return null;
  }

  try {
    // 清理内容，移除多余的空白字符
    const cleanContent = content.trim().replace(/\s+/g, ' ');
    
    // 解析控股股东信息
    const controllingShareholder = parseControllingShareholder(cleanContent);
    
    // 解析实际控制人信息
    const actualController = parseActualController(cleanContent);
    
    // 解析控制关系结构
    const controlStructure = parseControlStructure(cleanContent);
    
    // 提取更新日期
    const updateDate = extractUpdateDate(cleanContent);

    if (!controllingShareholder && !actualController) {
      return null;
    }

    return {
      controllingShareholder: controllingShareholder || createEmptyControllingShareholder(),
      actualController: actualController || createEmptyActualController(),
      controlStructure,
      updateDate
    };
  } catch (error) {
    console.error('解析控股股东数据失败:', error);
    return null;
  }
}

/**
 * 解析控股股东信息
 * @param content 内容
 * @returns 控股股东信息
 */
function parseControllingShareholder(content: string): ControllingShareholder | null {
  // 查找控股股东信息
  const patterns = [
    // 标准格式：控股股东：XXX，持股数量：XXX，持股比例：XXX
    /控股股东[：:]\s*([^，,；;\n]+)[，,；;\n]\s*持股数量[：:]\s*([^，,；;\n]+)[，,；;\n]\s*持股比例[：:]\s*([^，,；;\n]+)/,
    // 分行格式
    /控股股东[：:]\s*([^\n]+)\n.*?持股数量[：:]\s*([^\n]+)\n.*?持股比例[：:]\s*([^\n]+)/,
    // 简化格式
    /控股股东[：:]\s*([^，,；;\n]+)[，,；;\n]\s*持股比例[：:]\s*([^，,；;\n]+)/
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      const name = match[1]?.trim() || '';
      const shares = match[2]?.trim() || '';
      const ratio = match[3]?.trim() || match[2]?.trim() || '';

      if (name) {
        return {
          name: cleanText(name),
          shares: cleanNumberValue(shares),
          ratio: cleanNumberValue(ratio),
          type: extractShareholderType(name)
        };
      }
    }
  }

  return null;
}

/**
 * 解析实际控制人信息
 * @param content 内容
 * @returns 实际控制人信息
 */
function parseActualController(content: string): ActualController | null {
  // 查找实际控制人信息
  const patterns = [
    // 标准格式：实际控制人：XXX，控制方式：XXX，控制比例：XXX
    /实际控制人[：:]\s*([^，,；;\n]+)[，,；;\n]\s*控制方式[：:]\s*([^，,；;\n]+)[，,；;\n]\s*控制比例[：:]\s*([^，,；;\n]+)/,
    // 分行格式
    /实际控制人[：:]\s*([^\n]+)\n.*?控制方式[：:]\s*([^\n]+)\n.*?控制比例[：:]\s*([^\n]+)/,
    // 简化格式
    /实际控制人[：:]\s*([^，,；;\n]+)[，,；;\n]\s*控制比例[：:]\s*([^，,；;\n]+)/
  ];

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      const name = match[1]?.trim() || '';
      const controlMethod = match[2]?.trim() || '';
      const controlRatio = match[3]?.trim() || match[2]?.trim() || '';

      if (name) {
        return {
          name: cleanText(name),
          controlMethod: cleanText(controlMethod),
          controlRatio: cleanNumberValue(controlRatio),
          type: extractControllerType(name)
        };
      }
    }
  }

  return null;
}

/**
 * 解析控制关系结构
 * @param content 内容
 * @returns 控制关系结构
 */
function parseControlStructure(content: string): ControlStructure[] | null {
  const structures: ControlStructure[] = [];
  
  // 查找控制关系结构
  const structurePatterns = [
    // 层级结构格式
    /(\d+级[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+))/g,
    // 简化格式
    /([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/g
  ];

  for (const pattern of structurePatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const level = match[1]?.trim() || match[1]?.trim() || '';
      const name = match[2]?.trim() || '';
      const ratio = match[3]?.trim() || '';

      if (name && ratio) {
        structures.push({
          level: cleanText(level),
          name: cleanText(name),
          ratio: cleanNumberValue(ratio)
        });
      }
    }
    
    if (structures.length > 0) {
      break;
    }
  }

  return structures.length > 0 ? structures : null;
}

/**
 * 提取股东类型
 * @param name 股东名称
 * @returns 股东类型
 */
function extractShareholderType(name: string): string {
  if (name.includes('国有') || name.includes('国资委') || name.includes('政府')) {
    return '国有';
  } else if (name.includes('民营') || name.includes('私人') || name.includes('个人')) {
    return '民营';
  } else if (name.includes('外资') || name.includes('外国') || name.includes('国际')) {
    return '外资';
  } else if (name.includes('集体') || name.includes('合作社')) {
    return '集体';
  } else {
    return '其他';
  }
}

/**
 * 提取控制人类型
 * @param name 控制人名称
 * @returns 控制人类型
 */
function extractControllerType(name: string): string {
  if (name.includes('自然人') || name.includes('个人') || /^[\u4e00-\u9fa5]{2,4}$/.test(name)) {
    return '自然人';
  } else if (name.includes('政府') || name.includes('国资委') || name.includes('国有')) {
    return '政府';
  } else {
    return '法人';
  }
}

/**
 * 清理文本
 * @param text 原始文本
 * @returns 清理后的文本
 */
function cleanText(text: string): string {
  return text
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

/**
 * 创建空的控股股东信息
 * @returns 空的控股股东信息
 */
function createEmptyControllingShareholder(): ControllingShareholder {
  return {
    name: '--',
    shares: '--',
    ratio: '--',
    type: '--'
  };
}

/**
 * 创建空的实际控制人信息
 * @returns 空的实际控制人信息
 */
function createEmptyActualController(): ActualController {
  return {
    name: '--',
    controlMethod: '--',
    controlRatio: '--',
    type: '--'
  };
}
