import { type AxiosInstance, type AxiosRequestConfig } from 'axios';
interface HttpClientConfig {
    baseURL?: string;
    timeout?: number;
    headers?: Record<string, string>;
}
export declare function createHttpClient(config?: HttpClientConfig): AxiosInstance;
export declare function recreateHttpClient(): AxiosInstance;
export declare function getHttpClient(): AxiosInstance;
export declare function generateRequestId(): string;
export declare function generateRequestKey(config: AxiosRequestConfig): string;
export declare function addPendingRequest(config: AxiosRequestConfig): void;
export declare function removePendingRequest(config: AxiosRequestConfig): void;
export {};
