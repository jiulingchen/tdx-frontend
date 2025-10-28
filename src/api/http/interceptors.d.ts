import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from './types';
export declare function requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig;
export declare function responseInterceptor(response: AxiosResponse<ApiResponse>): AxiosResponse<ApiResponse>;
export declare function errorInterceptor(error: AxiosError | any): Promise<never>;
