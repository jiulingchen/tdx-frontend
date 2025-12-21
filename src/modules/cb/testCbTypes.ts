import type { ConvertibleBondListItem } from './types/cbTypes';

// Test that the type is properly imported
const testItem: ConvertibleBondListItem = {
  symbol: '110001',
  name: 'Test Bond',
  market: 'SH',
  issue_date: '2020-01-01',
  list_date: '2020-01-15',
  issue_scale: '1000000000',
  credit_rating: 'AAA'
};

// console.log(testItem); // 保留示例但不实际输出

// Test that the ConvertibleBondQuote type is properly imported
import type { ConvertibleBondQuote } from './types/cbTypes';

const testQuote: ConvertibleBondQuote = {
  symbol: '110001',
  name: 'Test Bond',
  market: 'SH',
  lastPrice: 100,
  change: 1,
  changePercent: 1.0,
  volume: 1000,
  turnover: 100000,
  open: 99,
  high: 101,
  low: 98,
  prevClose: 99,
  conversionPremium: 0.5,
  bondYield: 2.5,
  impliedVolatility: 0.2,
  underlyingPrice: 10,
  underlyingChange: 0.1,
  underlyingChangePercent: 1.0,
  updateTime: '2023-01-01T10:00:00Z'
};

// console.log(testQuote); // 保留示例但不实际输出