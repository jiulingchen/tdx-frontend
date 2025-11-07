/**
 * 策略模块统一导出入口
 * 解决命名冲突，实现解耦
 */
import { strategyApi as strategyServiceApi } from './strategy';
export { strategyServiceApi };
import { strategyApi as strategyDataApi } from './strategyApi';
import type { StrategyApi } from './strategyApi';
export { strategyDataApi };
export type { StrategyApi };
export declare const strategyApi: {
    service: {
        listDetail(): Promise<import("./strategy").StrategyDetailResponse>;
        list(): Promise<{
            items: string[];
        }>;
        run(payload: import("./strategy").StrategyRunRequest): Promise<{
            items?: import("./strategy").StrategySignal[];
            data?: any;
        }>;
        reloadModels(): Promise<{
            ok: boolean;
        }>;
    };
    data: {
        listModels(): Promise<import("axios").AxiosResponse<any, any, {}>>;
        modelsDetail(): Promise<import("axios").AxiosResponse<any, any, {}>>;
        run(body: Record<string, any>): Promise<import("axios").AxiosResponse<any, any, {}>>;
        reload(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    };
};
export * from './backtest';
export * from './composables/strategyListComposable';
