/**
 * 股本结构数据解析器主入口
 * 整合所有子解析器
 */

import { parseStructureSection } from './capitalStructureParser'
import { parseChangesSection } from './capitalChangesParser'
import { parseRestrictedSection } from './restrictedCirculationParser'
import { parseIncentivesSection } from './equityIncentiveParser'
import type { CompleteCapitalStructureData } from '../types/capitalStructureTypes'

/**
 * 解析完整的股本结构数据
 * @param content 完整的股本结构数据内容
 * @returns 解析后的完整股本结构数据
 */
export const parseCapitalStructureData = (content: string): CompleteCapitalStructureData => {
  console.log('开始解析股本结构数据');
  console.log('原始内容长度:', content.length);
  console.log('原始内容前500字符:', content.substring(0, 500));
  
  const result: CompleteCapitalStructureData = {
    structure: null,
    changes: null,
    restricted: null,
    incentives: null
  }

  // 解析各个部分
  result.structure = parseStructureSection(content)
  result.changes = parseChangesSection(content)
  result.restricted = parseRestrictedSection(content)
  result.incentives = parseIncentivesSection(content)
  
  console.log('parseCapitalStructureData: 最终解析结果:', result);
  return result;
}

// 导出所有解析器
export { parseStructureSection } from './capitalStructureParser'
export { parseChangesSection } from './capitalChangesParser'
export { parseRestrictedSection } from './restrictedCirculationParser'
export { parseIncentivesSection } from './equityIncentiveParser'

// 导出类型
export type * from '../types/capitalStructureTypes'
