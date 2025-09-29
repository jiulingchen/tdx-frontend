/**
 * 股东增减持计划数据解析器
 */

import type { ShareholderPlansData, ShareholderPlan, ExecutionInfo } from '../types/shareholderPlansTypes';

/**
 * 解析股东增减持计划数据
 * @param content 原始内容
 * @returns 解析后的增减持计划数据
 */
export function parseShareholderPlansData(content: string): ShareholderPlansData | null {
  if (!content || typeof content !== 'string') {
    return null;
  }

  try {
    // 清理内容，移除多余的空白字符
    const cleanContent = content.trim().replace(/\s+/g, ' ');
    
    // 解析计划列表
    const plans = parsePlansList(cleanContent);
    
    if (plans.length === 0) {
      return null;
    }

    // 计算统计信息
    const totalPlans = plans.length;
    const increasePlans = plans.filter(plan => plan.type === '增持').length;
    const decreasePlans = plans.filter(plan => plan.type === '减持').length;
    const completedPlans = plans.filter(plan => plan.status === '已完成').length;
    
    // 提取更新日期
    const updateDate = extractUpdateDate(cleanContent);

    return {
      plans,
      totalPlans,
      increasePlans,
      decreasePlans,
      completedPlans,
      updateDate
    };
  } catch (error) {
    console.error('解析股东增减持计划数据失败:', error);
    return null;
  }
}

/**
 * 解析计划列表
 * @param content 内容
 * @returns 计划列表
 */
function parsePlansList(content: string): ShareholderPlan[] {
  const plans: ShareholderPlan[] = [];
  
  // 查找计划信息
  const planPatterns = [
    // 标准格式
    /计划类型[：:]\s*([^，,；;\n]+)[，,；;\n]\s*股东名称[：:]\s*([^，,；;\n]+)[，,；;\n]\s*计划数量[：:]\s*([^，,；;\n]+)[，,；;\n]\s*计划比例[：:]\s*([^，,；;\n]+)/g,
    // 简化格式
    /([^：:]+)[：:]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)[，,；;\n]\s*([^，,；;\n]+)/g
  ];

  for (const pattern of planPatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const plan = parsePlanInfo(match);
      if (plan) {
        plans.push(plan);
      }
    }
    
    if (plans.length > 0) {
      break;
    }
  }

  return plans;
}

/**
 * 解析单个计划信息
 * @param match 正则匹配结果
 * @returns 计划信息
 */
function parsePlanInfo(match: RegExpExecArray): ShareholderPlan | null {
  try {
    const type = match[1]?.trim() || '';
    const shareholderName = match[2]?.trim() || '';
    const planAmount = match[3]?.trim() || '';
    const planRatio = match[4]?.trim() || '';

    if (!type || !shareholderName) {
      return null;
    }

    return {
      type: cleanText(type),
      status: '进行中', // 默认状态
      announceDate: extractDate(match[0]) || '--',
      shareholderName: cleanText(shareholderName),
      planAmount: cleanNumberValue(planAmount),
      planRatio: cleanNumberValue(planRatio),
      planPeriod: '--',
      planPrice: '--',
      description: '',
      execution: undefined
    };
  } catch (error) {
    console.error('解析计划信息失败:', error);
    return null;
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
 * 提取日期
 * @param text 文本
 * @returns 日期
 */
function extractDate(text: string): string | null {
  const datePatterns = [
    /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/,
    /(\d{4}\/\d{1,2}\/\d{1,2})/,
    /(\d{4}-\d{1,2}-\d{1,2})/
  ];
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1].replace(/[年月日]/g, '-').replace(/\/-/g, '-');
    }
  }
  
  return null;
}

/**
 * 提取更新日期
 * @param content 内容
 * @returns 更新日期
 */
function extractUpdateDate(content: string): string {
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
