/**
 * 股东研究数据管理
 */
import type { ShareholdersData, ShareholdersSectionProps, ShareholdersSectionData } from './types/shareholdersTypes';
/**
 * 股东研究数据管理
 * @param props 组件属性
 * @returns 股东研究数据和方法
 */
export declare function useShareholders(props: ShareholdersSectionProps): ShareholdersSectionData;
/**
 * 股东研究数据管理（响应式版本）
 * @param props 组件属性
 * @returns 股东研究数据和方法
 */
export declare function useShareholdersReactive(props: ShareholdersSectionProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        shareholders: {
            name: string;
            shares: string;
            ratio: string;
            type: string;
            change: string;
            changeAmount: string;
            changeRatio: string;
        }[];
        totalShares: string;
        circulatingShares: string;
        updateDate: string;
    } | null, ShareholdersData | {
        shareholders: {
            name: string;
            shares: string;
            ratio: string;
            type: string;
            change: string;
            changeAmount: string;
            changeRatio: string;
        }[];
        totalShares: string;
        circulatingShares: string;
        updateDate: string;
    } | null>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean | null>;
    isEmpty: import("vue").ComputedRef<boolean>;
    fetchData: () => Promise<void>;
};
