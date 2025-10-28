/**
 * 股东增减持计划相关类型定义
 */
export interface ExecutionInfo {
    /** 已执行数量 */
    executedAmount: string;
    /** 执行比例 */
    executedRatio: string;
}
export interface ShareholderPlan {
    /** 计划类型 */
    type: string;
    /** 计划状态 */
    status: string;
    /** 公告日期 */
    announceDate: string;
    /** 股东名称 */
    shareholderName: string;
    /** 计划数量 */
    planAmount: string;
    /** 计划比例 */
    planRatio: string;
    /** 计划期间 */
    planPeriod: string;
    /** 计划价格 */
    planPrice?: string;
    /** 计划说明 */
    description?: string;
    /** 执行情况 */
    execution?: ExecutionInfo;
}
export interface ShareholderPlansData {
    /** 计划列表 */
    plans: ShareholderPlan[];
    /** 总计划数 */
    totalPlans: number;
    /** 增持计划数 */
    increasePlans: number;
    /** 减持计划数 */
    decreasePlans: number;
    /** 已完成计划数 */
    completedPlans: number;
    /** 更新日期 */
    updateDate: string;
}
export interface ShareholderPlansResponse {
    /** 原始内容 */
    content: string;
    /** 解析后的数据 */
    data?: ShareholderPlansData;
}
export interface ShareholderPlansProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ShareholderPlansSectionData {
    /** 加载状态 */
    loading: boolean;
    /** 错误信息 */
    error: string | null;
    /** 增减持计划数据 */
    data: ShareholderPlansData | null;
    /** 刷新数据 */
    refresh: () => Promise<void>;
}
