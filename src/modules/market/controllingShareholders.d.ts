/**
 * 控股股东与实际控制人数据管理
 */
import type { ControllingShareholdersData, ControllingShareholdersProps, ControllingShareholdersSectionData } from './types/controllingShareholdersTypes';
/**
 * 控股股东数据管理
 * @param props 组件属性
 * @returns 控股股东数据和方法
 */
export declare function useControllingShareholders(props: ControllingShareholdersProps): ControllingShareholdersSectionData;
/**
 * 控股股东数据管理（响应式版本）
 * @param props 组件属性
 * @returns 控股股东数据和方法
 */
export declare function useControllingShareholdersReactive(props: ControllingShareholdersProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        controllingShareholder: {
            name: string;
            shares: string;
            ratio: string;
            type: string;
        };
        actualController: {
            name: string;
            controlMethod: string;
            controlRatio: string;
            type: string;
        };
        controlStructure?: {
            level: string;
            name: string;
            ratio: string;
        }[] | undefined;
        updateDate: string;
    } | null, ControllingShareholdersData | {
        controllingShareholder: {
            name: string;
            shares: string;
            ratio: string;
            type: string;
        };
        actualController: {
            name: string;
            controlMethod: string;
            controlRatio: string;
            type: string;
        };
        controlStructure?: {
            level: string;
            name: string;
            ratio: string;
        }[] | undefined;
        updateDate: string;
    } | null>;
    refresh: () => Promise<void>;
    hasData: import("vue").ComputedRef<boolean>;
    isEmpty: import("vue").ComputedRef<boolean>;
    fetchData: () => Promise<void>;
};
