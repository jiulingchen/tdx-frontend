/**
 * 股本变化数据解析器
 * 负责解析【2.股本变化】部分的数据
 */
export interface CapitalChangesData {
    data: Array<{
        date: string;
        totalShares: string;
        circulatingShares: string;
        restrictedShares: string;
        changeReason: string;
    }>;
}
/**
 * 解析股本变化部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股本变化数据
 */
export declare const parseChangesSection: (content: string) => CapitalChangesData;
