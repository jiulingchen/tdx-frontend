/**
 * 错误处理工具函数
 */

/**
 * 检查是否为请求取消错误
 * @param error 错误对象
 * @returns 是否为取消错误
 */
export function isCanceledError(error: any): boolean {
  return (
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.message === 'canceled' ||
    error?.message?.includes('canceled')
  )
}

/**
 * 处理API请求错误，忽略取消错误
 * @param error 错误对象
 * @param errorMessage 错误消息前缀
 * @param onError 错误处理回调
 * @returns 是否为取消错误
 */
export function handleApiError(
  error: any,
  errorMessage: string,
  onError?: (error: any) => void
): boolean {
  // 如果是取消错误，直接返回，不处理
  if (isCanceledError(error)) {
    return true
  }

  // 处理其他错误
  console.error(errorMessage, error)
  if (onError) {
    onError(error)
  }
  
  return false
}

/**
 * 创建安全的错误处理函数
 * @param errorMessage 错误消息前缀
 * @param onError 错误处理回调
 * @returns 错误处理函数
 */
export function createErrorHandler(
  errorMessage: string,
  onError?: (error: any) => void
) {
  return (error: any) => {
    return handleApiError(error, errorMessage, onError)
  }
}
