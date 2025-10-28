/**
 * 股东研究相关类型定义
 */
export interface ShareholderInfo {
    /** 股东名称 */
    name: string;
    /** 持股数量 */
    shares: string;
    /** 持股比例 */
    ratio: string;
    /** 持股类型 */
    type: string;
    /** 变动情况 */
    change: string;
    /** 变动数量 */
    changeAmount: string;
    /** 变动比例 */
    changeRatio: string;
}
export interface ShareholdersData {
    /** 股东列表 */
    shareholders: ShareholderInfo[];
    /** 总股本 */
    totalShares: string;
    /** 流通股本 */
    circulatingShares: string;
    /** 更新日期 */
    updateDate: string;
}
export interface ShareholdersResponse {
    /** 原始内容 */
    content: string;
    /** 解析后的数据 */
    data?: ShareholdersData;
}
export interface ShareholdersSectionProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ShareholdersSectionData {
    /** 加载状态 */
    loading: boolean;
    /** 错误信息 */
    error: string | null;
    /** 股东数据 */
    data: ShareholdersData | null;
    /** 刷新数据 */
    refresh: () => Promise<void>;
}
