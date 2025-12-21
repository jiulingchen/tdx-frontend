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