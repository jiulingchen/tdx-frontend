import { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';
export interface ApiResponse<T = any> {
    code?: number;
    message?: string;
    details?: any;
    data?: T;
    success?: boolean;
}
export interface HttpError {
    status: number;
    message: string;
    code?: string | number;
    details?: any;
    raw?: any;
    retryable?: boolean;
    category?: string;
    severity?: string;
    userAction?: string;
}
declare let http: AxiosInstance;
export declare const recreateHttpClient: () => void;
export declare const requestWithRetry: <T = any>(config: AxiosRequestConfig, retryCount?: number) => Promise<T>;
export declare const setAuthToken: (token: string | null) => void;
export declare const setApiKey: (key: string | null) => void;
export default http;
export type { AxiosInstance, AxiosRequestConfig, AxiosResponse };
