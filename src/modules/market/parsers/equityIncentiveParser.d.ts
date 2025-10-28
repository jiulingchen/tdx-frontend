/**
 * 股权激励数据解析器
 * 负责解析【4.股权激励】部分的数据
 */
export interface EquityIncentivePlan {
    planName: string;
    planType: string;
    totalShares: string;
    totalRatio: string;
    grantDate: string;
    exercisePrice: string;
    participants: Array<{
        name: string;
        position: string;
        shares: string;
        ratio: string;
        grantDate: string;
        exercisePrice: string;
    }>;
    eventDate: string;
    latestAnnouncementDate: string;
    eventProcess: string;
    stockSource: string;
    validityPeriod: string;
    validityStartDate: string;
    validityEndDate: string;
    planDescription: string;
    priceDeterminationMethod: string;
    exerciseConditionDescription: string;
    progressDescription: string;
    [key: string]: any;
}
export interface EquityIncentiveData {
    plans: Array<EquityIncentivePlan>;
}
/**
 * 解析股权激励部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股权激励数据
 */
export declare const parseIncentivesSection: (content: string) => EquityIncentiveData | null;
