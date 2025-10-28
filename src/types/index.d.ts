export * from './api';
export * from './generated/api-types';
export type ApiRequest<T = any> = T;
export type ApiSuccessResponse<T> = T;
export type ApiErrorResponse = any;
export interface ApiClient {
    get(url: string, params?: Record<string, any>): Promise<any>;
    post(url: string, data?: any): Promise<any>;
    put(url: string, data?: any): Promise<any>;
    delete(url: string): Promise<any>;
}
export interface RequestOptions {
    headers?: Record<string, string>;
    timeout?: number;
    retries?: number;
}
export interface ResponseWrapper<T> {
    data: T;
    status: number;
    statusText: string;
    headers: Record<string, string>;
}
export type ExtractApiResponse<T> = T extends any ? any : never;
export type ExtractPaginatedResponse<T> = T extends any ? any : never;
export * from './navigation';
