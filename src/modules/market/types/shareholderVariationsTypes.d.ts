/**
 * 股东变化相关类型定义
 */
export interface ShareholderVariation {
    /** 股东名称 */
    shareholderName: string;
    /** 变化类型 */
    variationType: string;
    /** 变化数量 */
    variationAmount: string;
    /** 变化比例 */
    variationRatio: string;
    /** 变化日期 */
    variationDate: string;
    /** 变化原因 */
    variationReason: string;
    /** 股东性质 */
    shareholderType: string;
}
export interface ShareholderVariationsData {
    /** 变化列表 */
    variations: ShareholderVariation[];
    /** 更新日期 */
    updateDate: string;
}
export interface ShareholderVariationsProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ShareholderVariationsSectionData {
    /** 加载状态 */
    loading: boolean;
    /** 错误信息 */
    error: string | null;
    /** 股东变化数据 */
    data: ShareholderVariationsData | null;
    /** 刷新数据 */
    refresh: () => Promise<void>;
}
