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

  return result;
}

// 导出所有解析器
export { parseStructureSection } from './capitalStructureParser'
export { parseChangesSection } from './capitalChangesParser'
export { parseRestrictedSection } from './restrictedCirculationParser'
export { parseIncentivesSection } from './equityIncentiveParser'
export { parseShareholdersData } from './shareholdersParser'
export { parseControllingShareholdersData } from './controllingShareholdersParser'
export { parseShareholderPlansData } from './shareholderPlansParser'
export { parseIndustryPosition } from './industryPositionParser'
export { parseMainFundsTracking, parseMainFundsTrackingAsync, parseShareholderChanges } from './mainFundsTrackingParser'
export { parseInstitutionalHoldingsData, formatShares, formatRatio, formatChange } from './institutionalHoldingsParser'
export { parseExecutiveGovernance, formatDate, formatAmount } from './executiveGovernanceParser'

// 导出类型
export type * from '../types/capitalStructureTypes'
export type * from '../types/shareholdersTypes'
export type * from '../types/controllingShareholdersTypes'
export type * from '../types/shareholderPlansTypes'
export type * from '../types/shareholderChangesTypes'
export type * from '../types/shareholderVariationsTypes'
export type * from '../types/industryPositionTypes'
export type * from '../types/institutionalHoldingsTypes'
export type * from '../types/executiveGovernanceTypes'
