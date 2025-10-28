/**
 * 股东增减持计划数据管理
 */
import type { ShareholderPlansData, ShareholderPlansProps } from './types/shareholderPlansTypes';
/**
 * 股东增减持计划数据管理（响应式版本）
 * @param props 组件属性
 * @returns 增减持计划数据和方法
 */
export declare function useShareholderPlans(props: ShareholderPlansProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        plans: {
            type: string;
            status: string;
            announceDate: string;
            shareholderName: string;
            planAmount: string;
            planRatio: string;
            planPeriod: string;
            planPrice?: string | undefined;
            description?: string | undefined;
            execution?: {
                executedAmount: string;
                executedRatio: string;
            } | undefined;
        }[];
        totalPlans: number;
        increasePlans: number;
        decreasePlans: number;
        completedPlans: number;
        updateDate: string;
    } | null, ShareholderPlansData | {
        plans: {
            type: string;
            status: string;
            announceDate: string;
            shareholderName: string;
            planAmount: string;
            planRatio: string;
            planPeriod: string;
            planPrice?: string | undefined;
            description?: string | undefined;
            execution?: {
                executedAmount: string;
                executedRatio: string;
            } | undefined;
        }[];
        totalPlans: number;
        increasePlans: number;
        decreasePlans: number;
        completedPlans: number;
        updateDate: string;
    } | null>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean | null>;
    isEmpty: import("vue").ComputedRef<boolean>;
    fetchData: () => Promise<void>;
};
