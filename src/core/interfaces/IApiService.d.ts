/**
 * API服务接口
 * 定义统一的API服务接口，实现解耦
 */
export interface IApiService {
    query<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>;
    get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>;
    post<T = any>(endpoint: string, data?: any): Promise<T>;
    put<T = any>(endpoint: string, data?: any): Promise<T>;
    delete<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>;
}
