/**
 * 机构持股汇总数据解析器
 */

export interface InstitutionalHoldingsSummaryData {
  dates: string[]
  institutionCounts: string[]
  totalHoldings: string[]
  changes: string[]
  ratios: string[]
  fundHoldings: string[]
  fundRatios: string[]
  latestInstitutionCount: string
  latestTotalHolding: string
}

/**
 * 解析机构持股汇总数据
 * @param content 原始数据内容
 * @returns 解析后的汇总数据
 */
export function parseInstitutionalHoldingsSummary(content: string): InstitutionalHoldingsSummaryData | null {
  try {
    // 提取表格数据部分
    const tableMatch = content.match(/【1\.机构持股汇总】([\s\S]*?)注：/);
    if (!tableMatch) {
      console.warn('未找到机构持股汇总表格数据');
      return null;
    }

    const tableContent = tableMatch[1];
    
    // 解析日期行 - 使用字符串搜索方式
    const dateLineStart = tableContent.indexOf('报告日期');
    if (dateLineStart === -1) {
      console.warn('未找到报告日期数据');
      console.log('表格内容:', JSON.stringify(tableContent.substring(0, 500)));
      return null;
    }
    
    const dateLineEnd = tableContent.indexOf('\r\n', dateLineStart);
    if (dateLineEnd === -1) {
      console.warn('未找到日期行结束位置');
      return null;
    }
    
    const dateLine = tableContent.substring(dateLineStart, dateLineEnd);
    
    // 提取日期数据部分
    const dateDataStart = dateLine.indexOf('｜') + 1;
    const dateDataEnd = dateLine.lastIndexOf('｜');
    const dateData = dateLine.substring(dateDataStart, dateDataEnd);
    
    const dates = dateData.split('｜').map(date => date.trim()).filter(date => date && date !== '');
    
    // 解析各数据行 - 使用字符串搜索方式
    const institutionCounts: string[] = [];
    const totalHoldings: string[] = [];
    const changes: string[] = [];
    const ratios: string[] = [];
    const fundHoldings: string[] = [];
    const fundRatios: string[] = [];

    // 解析数据行的通用函数
    const parseDataRow = (label: string): string[] => {
      const lineStart = tableContent.indexOf(label);
      if (lineStart === -1) return [];
      
      const lineEnd = tableContent.indexOf('\r\n', lineStart);
      if (lineEnd === -1) return [];
      
      const line = tableContent.substring(lineStart, lineEnd);
      const dataStart = line.indexOf('｜') + 1;
      const dataEnd = line.lastIndexOf('｜');
      const data = line.substring(dataStart, dataEnd);
      
      return data.split('｜').map(item => item.trim()).filter(item => item && item !== '');
    };

    // 解析各数据行
    institutionCounts.push(...parseDataRow('机构数量(家)'));
    totalHoldings.push(...parseDataRow('累计持有(股)'));
    changes.push(...parseDataRow('较上期变化(股)'));
    ratios.push(...parseDataRow('累计持仓比例'));
    fundHoldings.push(...parseDataRow('基金持股(股)'));
    fundRatios.push(...parseDataRow('基金持仓比例'));

    // 获取最新数据
    const latestInstitutionCount = institutionCounts[0] || '0';
    const latestTotalHolding = totalHoldings[0] || '0';

    return {
      dates,
      institutionCounts,
      totalHoldings,
      changes,
      ratios,
      fundHoldings,
      fundRatios,
      latestInstitutionCount,
      latestTotalHolding
    };

  } catch (error) {
    console.error('解析机构持股汇总数据失败:', error);
    return null;
  }
}

/**
 * 格式化数字显示
 * @param value 原始值
 * @returns 格式化后的值
 */
export function formatNumber(value: string): string {
  if (!value) return '0';
  
  // 移除空格
  const cleanValue = value.replace(/\s/g, '');
  
  // 如果已经是格式化好的（包含亿、万等），直接返回
  if (cleanValue.includes('亿') || cleanValue.includes('万') || cleanValue.includes('%')) {
    return cleanValue;
  }
  
  // 尝试解析数字
  const num = parseFloat(cleanValue.replace(/[^\d.-]/g, ''));
  if (isNaN(num)) return cleanValue;
  
  if (num >= 100000000) {
    return (num / 100000000).toFixed(2) + '亿';
  } else if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万';
  }
  
  return cleanValue;
}

/**
 * 获取变化趋势
 * @param changes 变化数据数组
 * @returns 趋势描述
 */
export function getTrendDescription(changes: string[]): string {
  if (!changes || changes.length < 2) return '未知';
  
  const latestChange = changes[0];
  const previousChange = changes[1];
  
  if (!latestChange || !previousChange) return '未知';
  
  // 提取数字部分
  const latestNum = parseFloat(latestChange.replace(/[^\d.-]/g, ''));
  const previousNum = parseFloat(previousChange.replace(/[^\d.-]/g, ''));
  
  if (isNaN(latestNum) || isNaN(previousNum)) return '未知';
  
  if (latestNum > 0 && previousNum > 0) {
    return '持续增持';
  } else if (latestNum < 0 && previousNum < 0) {
    return '持续减持';
  } else if (latestNum > 0 && previousNum < 0) {
    return '转为增持';
  } else if (latestNum < 0 && previousNum > 0) {
    return '转为减持';
  } else if (latestNum > 0) {
    return '增持';
  } else if (latestNum < 0) {
    return '减持';
  }
  
  return '持平';
}
