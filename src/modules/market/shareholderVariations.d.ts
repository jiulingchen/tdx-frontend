/**
 * 股东变化数据管理
 */
import type { ShareholderVariationsData, ShareholderVariationsProps } from './types/shareholderVariationsTypes';
/**
 * 股东变化数据管理（响应式版本）
 * @param props 组件属性
 * @returns 股东变化数据和方法
 */
export declare function useShareholderVariations(props: ShareholderVariationsProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        variations: {
            shareholderName: string;
            variationType: string;
            variationAmount: string;
            variationRatio: string;
            variationDate: string;
            variationReason: string;
            shareholderType: string;
        }[];
        updateDate: string;
    } | null, ShareholderVariationsData | {
        variations: {
            shareholderName: string;
            variationType: string;
            variationAmount: string;
            variationRatio: string;
            variationDate: string;
            variationReason: string;
            shareholderType: string;
        }[];
        updateDate: string;
    } | null>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean | null>;
    isEmpty: import("vue").ComputedRef<boolean>;
    fetchData: () => Promise<void>;
};
