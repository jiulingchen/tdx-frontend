import type { CompleteCapitalStructureData } from './types/capitalStructureTypes';
export type { CompleteCapitalStructureData as CapitalStructureData, CapitalStructureProps } from './types/capitalStructureTypes';
export declare function useCapitalStructure(): {
    capitalStructureData: import("vue").Ref<{
        structure: {
            dates: string[];
            data: Array<{
                [key: string]: string;
            }>;
        } | null;
        changes: {
            data: {
                date: string;
                totalShares: string;
                circulatingShares: string;
                restrictedShares: string;
                changeReason: string;
            }[];
        } | null;
        restricted: {
            data: {
                shareholder: string;
                releaseDate: string;
                newlyAvailable: string;
                restrictionType: string;
                restrictionReason: string;
            }[];
        } | null;
        incentives: {
            plans: {
                planName: string;
                planType: string;
                totalShares: string;
                totalRatio: string;
                grantDate: string;
                exercisePrice: string;
                participants: {
                    name: string;
                    position: string;
                    shares: string;
                    ratio: string;
                    grantDate: string;
                    exercisePrice: string;
                }[];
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
            }[];
        } | null;
    }, CompleteCapitalStructureData | {
        structure: {
            dates: string[];
            data: Array<{
                [key: string]: string;
            }>;
        } | null;
        changes: {
            data: {
                date: string;
                totalShares: string;
                circulatingShares: string;
                restrictedShares: string;
                changeReason: string;
            }[];
        } | null;
        restricted: {
            data: {
                shareholder: string;
                releaseDate: string;
                newlyAvailable: string;
                restrictionType: string;
                restrictionReason: string;
            }[];
        } | null;
        incentives: {
            plans: {
                planName: string;
                planType: string;
                totalShares: string;
                totalRatio: string;
                grantDate: string;
                exercisePrice: string;
                participants: {
                    name: string;
                    position: string;
                    shares: string;
                    ratio: string;
                    grantDate: string;
                    exercisePrice: string;
                }[];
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
            }[];
        } | null;
    }>;
    loading: import("vue").Ref<boolean, boolean>;
    fetchCapitalStructure: (symbol: string, market: "SH" | "SZ", limit?: number) => Promise<void>;
};
