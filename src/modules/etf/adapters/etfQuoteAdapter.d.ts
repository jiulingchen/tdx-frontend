/**
 * ETF报价适配器
 * 将ETF API数据转换为统一格式
 * 从组件层移到模块层，避免模块依赖组件
 */
import type { RealTimeQuoteData } from '@/core/types/shared';
/**
 * 获取ETF报价数据
 */
export declare function fetchEtfQuote(symbol: string, market: 'SH' | 'SZ'): Promise<RealTimeQuoteData | null>;
