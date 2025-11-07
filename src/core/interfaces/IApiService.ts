/**
 * API服务接口
 * 定义统一的API服务接口，实现解耦
 */

export interface IApiService {
  // 基础查询方法
  query<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>
  
  // GET请求
  get<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>
  
  // POST请求
  post<T = any>(endpoint: string, data?: any): Promise<T>
  
  // PUT请求
  put<T = any>(endpoint: string, data?: any): Promise<T>
  
  // DELETE请求
  delete<T = any>(endpoint: string, params?: Record<string, any>): Promise<T>
}

