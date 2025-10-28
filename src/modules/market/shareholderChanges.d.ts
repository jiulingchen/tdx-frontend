/**
 * 股东持股变动数据管理
 */
import type { ShareholderChangesData, ShareholderChangesProps } from './types/shareholderChangesTypes';
/**
 * 股东持股变动数据管理（响应式版本）
 * @param props 组件属性
 * @returns 持股变动数据和方法
 */
export declare function useShareholderChanges(props: ShareholderChangesProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        changes: {
            shareholderName: string;
            changeType: string;
            changeAmount: string;
            changeRatio: string;
            beforeRatio: string;
            afterRatio: string;
            changeDate: string;
        }[];
        updateDate: string;
        hasData: boolean;
    } | null, ShareholderChangesData | {
        changes: {
            shareholderName: string;
            changeType: string;
            changeAmount: string;
            changeRatio: string;
            beforeRatio: string;
            afterRatio: string;
            changeDate: string;
        }[];
        updateDate: string;
        hasData: boolean;
    } | null>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean | null>;
    isEmpty: import("vue").ComputedRef<boolean | null>;
    fetchData: () => Promise<void>;
};
