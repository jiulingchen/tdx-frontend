import type { AxiosRequestConfig } from 'axios';
export declare const requestWithRetry: <T = any>(config: AxiosRequestConfig, retryCount?: number) => Promise<T>;
export declare function setAuthToken(token: string | null): void;
export declare function setApiKey(key: string | null): void;
