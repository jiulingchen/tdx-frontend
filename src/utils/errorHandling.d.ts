/**
 * 错误处理工具函数
 */
/**
 * 检查是否为请求取消错误
 * @param error 错误对象
 * @returns 是否为取消错误
 */
export declare function isCanceledError(error: any): boolean;
/**
 * 处理API请求错误，忽略取消错误
 * @param error 错误对象
 * @param errorMessage 错误消息前缀
 * @param onError 错误处理回调
 * @returns 是否为取消错误
 */
export declare function handleApiError(error: any, errorMessage: string, onError?: (error: any) => void): boolean;
/**
 * 创建安全的错误处理函数
 * @param errorMessage 错误消息前缀
 * @param onError 错误处理回调
 * @returns 错误处理函数
 */
export declare function createErrorHandler(errorMessage: string, onError?: (error: any) => void): (error: any) => boolean;
