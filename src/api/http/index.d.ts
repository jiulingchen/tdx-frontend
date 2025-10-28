import { getHttpClient, recreateHttpClient } from './core';
import { requestWithRetry } from './retry';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse, HttpError } from './types';
declare let http: AxiosInstance;
export declare const recreateHttp: () => void;
export default http;
export { requestWithRetry, getHttpClient, recreateHttpClient };
export type { AxiosInstance, AxiosRequestConfig, AxiosResponse, ApiResponse, HttpError };
