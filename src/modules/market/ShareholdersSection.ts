/**
 * 股东研究组件
 * 使用动态导入避免强耦合
 */

import type { ShareholdersSectionProps } from './types/shareholdersTypes'

// 使用动态导入，避免直接依赖组件
export function getShareholdersSection() {
  return import('@/components/Market/ShareholdersSection/index.vue')
}

// 导出类型，供外部使用
export type { ShareholdersSectionProps }
