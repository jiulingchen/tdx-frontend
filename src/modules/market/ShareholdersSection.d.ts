/**
 * 股东研究组件
 * 使用动态导入避免强耦合
 */
import type { ShareholdersSectionProps } from './types/shareholdersTypes';
export declare function getShareholdersSection(): Promise<typeof import("*.vue")>;
export type { ShareholdersSectionProps };
