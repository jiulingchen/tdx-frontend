/**
 * 异步解析工具
 * 用于处理大数据量的解析任务，避免阻塞主线程
 */

/**
 * 异步解析函数
 * @param parser 解析函数
 * @param data 要解析的数据
 * @param chunkSize 每次处理的数据块大小
 * @returns Promise<解析结果>
 */
export async function parseAsync<T, R>(
  parser: (data: T) => R,
  data: T,
  chunkSize: number = 1000
): Promise<R> {
  return new Promise((resolve, reject) => {
    // 使用 setTimeout 将解析任务放到下一个事件循环
    setTimeout(() => {
      try {
        const result = parser(data)
        resolve(result)
      } catch (error) {
        reject(error)
      }
    }, 0)
  })
}

/**
 * 分块处理大数据
 * @param items 数据项数组
 * @param processor 处理函数
 * @param chunkSize 每块大小
 * @returns Promise<处理结果数组>
 */
export async function processInChunks<T, R>(
  items: T[],
  processor: (item: T) => R,
  chunkSize: number = 100
): Promise<R[]> {
  const results: R[] = []
  
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize)
    
    // 处理当前块
    const chunkResults = chunk.map(processor)
    results.push(...chunkResults)
    
    // 如果还有更多数据，让出控制权
    if (i + chunkSize < items.length) {
      await new Promise(resolve => setTimeout(resolve, 0))
    }
  }
  
  return results
}

/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param delay 延迟时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    timeoutId = setTimeout(() => {
      func(...args)
    }, delay)
  }
}

/**
 * 节流函数
 * @param func 要节流的函数
 * @param delay 延迟时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0
  
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      func(...args)
    }
  }
}
