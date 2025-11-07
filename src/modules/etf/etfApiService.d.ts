import type { EtfInfo } from './types';
/**
 * ETF信息API服务
 */
export declare class EtfInfoApiService {
    /**
     * 获取ETF信息
     */
    static getEtfInfo(params: {
        symbol: string;
        market: 'SH' | 'SZ';
    }, signal?: AbortSignal): Promise<any>;
}
export declare const searchEtf: (keyword: string, market?: "SH" | "SZ") => Promise<EtfInfo[]>;
export declare const getEtfDetail: (symbol: string, market: "SH" | "SZ") => Promise<EtfInfo | null>;
export declare const fetchEtfQuote: (symbol: string, market: "SH" | "SZ") => Promise<any>;
