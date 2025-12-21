// Test importing from core types
import type { Schemas } from '@/core/types';

// Test that the type is properly imported
const testBar: Schemas.Bar = {
  symbol: '000001',
  market: 'SH',
  category: 'day',
  time: '2023-01-01',
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1000000,
  amount: 100000000
};

// console.log(testBar); // 保留示例但不实际输出