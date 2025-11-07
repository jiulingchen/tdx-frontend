/**
 * API服务注册表
 * 通过依赖注入避免模块间直接依赖
 */
import type { IApiService } from '../interfaces/IApiService';
/**
 * 注册API服务
 */
export declare function registerApiService(serviceKey: symbol, service: IApiService): void;
/**
 * 获取API服务
 */
export declare function getApiService(serviceKey: symbol): IApiService | undefined;
/**
 * API服务键
 */
export declare const API_SERVICE_KEYS: {
    readonly MARKET: symbol;
    readonly GPU: symbol;
    readonly ETF: symbol;
    readonly CB: symbol;
};
