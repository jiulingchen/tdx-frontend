/**
 * 股东持股变动相关类型定义
 */
export interface ShareholderChange {
    /** 股东名称 */
    shareholderName: string;
    /** 变动类型 */
    changeType: string;
    /** 变动数量 */
    changeAmount: string;
    /** 变动比例 */
    changeRatio: string;
    /** 变动前比例 */
    beforeRatio: string;
    /** 变动后比例 */
    afterRatio: string;
    /** 变动日期 */
    changeDate: string;
}
export interface ShareholderChangesData {
    /** 变动列表 */
    changes: ShareholderChange[];
    /** 更新日期 */
    updateDate: string;
    /** 是否有数据 */
    hasData: boolean;
}
export interface ShareholderChangesProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ShareholderChangesSectionData {
    /** 加载状态 */
    loading: boolean;
    /** 错误信息 */
    error: string | null;
    /** 持股变动数据 */
    data: ShareholderChangesData | null;
    /** 刷新数据 */
    refresh: () => Promise<void>;
}
