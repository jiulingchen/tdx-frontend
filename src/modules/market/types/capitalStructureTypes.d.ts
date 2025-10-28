/**
 * 股本结构相关类型定义
 */
export interface CapitalStructureData {
    dates: string[];
    data: Array<{
        [key: string]: string;
    }>;
}
export interface CapitalChangesData {
    data: Array<{
        date: string;
        totalShares: string;
        circulatingShares: string;
        restrictedShares: string;
        changeReason: string;
    }>;
}
export interface RestrictedCirculationData {
    data: Array<{
        shareholder: string;
        releaseDate: string;
        newlyAvailable: string;
        restrictionType: string;
        restrictionReason: string;
    }>;
}
export interface EquityIncentiveParticipant {
    name: string;
    position: string;
    shares: string;
    ratio: string;
    grantDate: string;
    exercisePrice: string;
}
export interface EquityIncentivePlan {
    planName: string;
    planType: string;
    totalShares: string;
    totalRatio: string;
    grantDate: string;
    exercisePrice: string;
    participants: Array<EquityIncentiveParticipant>;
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
}
export interface EquityIncentiveData {
    plans: Array<EquityIncentivePlan>;
}
export interface CompleteCapitalStructureData {
    structure: CapitalStructureData | null;
    changes: CapitalChangesData | null;
    restricted: RestrictedCirculationData | null;
    incentives: EquityIncentiveData | null;
}
export interface CapitalStructureProps {
    symbol: string;
    market: 'SH' | 'SZ';
}
