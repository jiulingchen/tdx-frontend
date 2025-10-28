export interface CacheOptions {
    ttlMs?: number;
    maxSize?: number;
    namespace?: string;
}
export declare class SimpleCache {
    private store;
    private ttlMs;
    private maxSize;
    private ns;
    constructor(options?: CacheOptions);
    private key;
    get<T>(k: any): T | undefined;
    set<T>(k: any, v: T, ttlMs?: number): void;
    has(k: any): boolean;
    delete(k: any): void;
    clear(): void;
}
export declare const marketCache: SimpleCache;
export declare const factorCache: SimpleCache;
