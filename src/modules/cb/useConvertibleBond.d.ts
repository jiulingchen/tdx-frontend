import type { ConvertibleBondQuote, ConvertibleBondListItem } from './types/cbTypes';
import type { Schemas } from '../../types/generated/api-types';

export declare function useConvertibleBond(): {
  // 路由相关
  querySymbol: string;
  currentQuote: ConvertibleBondQuote | null;
  
  // 列表相关状态
  cbListLoading: boolean;
  cbListItems: ConvertibleBondListItem[];
  cbListPage: number;
  cbListPageSize: number;
  cbListTotal: number;
  listMarket: 'SH' | 'SZ';
  
  // UI相关状态
  showBackTop: boolean;
  isIconRotating: boolean;
  showMonitor: boolean;
  
  // K线图相关状态
  kCategory: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';
  klineBars: Schemas.Bar[];
  klineLoading: boolean;

  // 查询loading状态
  isLoading: boolean;

  // 市场概览状态
  overview: any;
  
  // 方法
  handleScroll: () => void;
  scrollToTop: () => void;
  handleIconHover: () => void;
  handleIconLeave: () => void;
  goBack: () => void;
  clearQuery: () => void;
  handleQueryWithRetry: (maxRetries?: number) => Promise<void>;
  fetchKlineData: (symbol: string, category: string) => Promise<void>;
  fetchCbList: (page?: number) => Promise<void>;
  getMarketFromSymbol: (symbol: string) => 'SH' | 'SZ';
};