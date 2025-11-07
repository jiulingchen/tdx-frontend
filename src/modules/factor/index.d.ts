/**
 * 因子模块统一导出入口
 * 解决命名冲突，实现解耦
 */
import { factorApi as factorServiceApi } from './factor';
export { factorServiceApi };
import { factorApi as factorDataApi } from './factorApi';
import type { FactorApi } from './factorApi';
export { factorDataApi };
export type { FactorApi };
export declare const factorApi: {
    service: {
        listClassifications(): Promise<any>;
        profile(factor_name: string): Promise<any>;
        recommend(payload: Record<string, any>): Promise<any>;
    };
    data: {
        listFactors(): Promise<import("axios").AxiosResponse<any, any, {}>>;
        getFactorInfo(factor_name: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
        computeFactor(params: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
        classifications(): Promise<import("axios").AxiosResponse<any, any, {}>>;
        recommendations(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    };
};
export * from './composables/factorsComposable';
