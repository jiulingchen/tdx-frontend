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
export declare function parseAsync<T, R>(parser: (data: T) => R, data: T, chunkSize?: number): Promise<R>;
/**
 * 分块处理大数据
 * @param items 数据项数组
 * @param processor 处理函数
 * @param chunkSize 每块大小
 * @returns Promise<处理结果数组>
 */
export declare function processInChunks<T, R>(items: T[], processor: (item: T) => R, chunkSize?: number): Promise<R[]>;
/**
 * 防抖函数
 * @param func 要防抖的函数
 * @param delay 延迟时间（毫秒）
 * @returns 防抖后的函数
 */
export declare function debounce<T extends (...args: any[]) => any>(func: T, delay: number): (...args: Parameters<T>) => void;
/**
 * 节流函数
 * @param func 要节流的函数
 * @param delay 延迟时间（毫秒）
 * @returns 节流后的函数
 */
export declare function throttle<T extends (...args: any[]) => any>(func: T, delay: number): (...args: Parameters<T>) => void;
