/**
 * 机构持股汇总数据解析器
 */
export interface InstitutionalHoldingsSummaryData {
    dates: string[];
    institutionCounts: string[];
    totalHoldings: string[];
    changes: string[];
    ratios: string[];
    fundHoldings: string[];
    fundRatios: string[];
    latestInstitutionCount: string;
    latestTotalHolding: string;
}
/**
 * 解析机构持股汇总数据
 * @param content 原始数据内容
 * @returns 解析后的汇总数据
 */
export declare function parseInstitutionalHoldingsSummary(content: string): InstitutionalHoldingsSummaryData | null;
/**
 * 格式化数字显示
 * @param value 原始值
 * @returns 格式化后的值
 */
export declare function formatNumber(value: string): string;
/**
 * 获取变化趋势
 * @param changes 变化数据数组
 * @returns 趋势描述
 */
export declare function getTrendDescription(changes: string[]): string;
