import type { IpoInfo } from '@/modules/market/companyProfile';
export interface IpoInfoProps {
    ipoInfo: IpoInfo;
}
export declare function useIpoInfo(props: IpoInfoProps): {
    hasAnyData: import("vue").ComputedRef<string>;
    hasSubscriptionData: import("vue").ComputedRef<string>;
    hasFirstDayData: import("vue").ComputedRef<string>;
    hasInstitutionData: import("vue").ComputedRef<string>;
    formatVolume: (volume: string, unit?: string) => string;
    formatMoney: (money: string) => string;
};
