/**
 * 股东研究内容解析器 - 解析API返回的content数据并分发到四个组件
 */
import type { ControllingShareholdersData } from '../types/controllingShareholdersTypes';
import type { ShareholderPlansData } from '../types/shareholderPlansTypes';
import type { ShareholderChangesData } from '../types/shareholderChangesTypes';
import type { ShareholderVariationsData } from '../types/shareholderVariationsTypes';
/**
 * 解析股东研究内容数据
 * @param content 原始内容
 * @returns 解析后的四个组件数据
 */
export declare function parseShareholdersContent(content: string): {
    controllingShareholders: ControllingShareholdersData | null;
    shareholderPlans: ShareholderPlansData | null;
    shareholderChanges: ShareholderChangesData | null;
    shareholderVariations: ShareholderVariationsData | null;
};
