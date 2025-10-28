/**
 * BOLL指标计算工具函数
 */

import {calculateMA} from './maCalculations';

// 计算布林带
export const calculateBOLL = (data: any[], period: number, multiplier: number): { upper: number[], middle: number[], lower: number[] } => {
  const middle = calculateMA(data, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
      continue;
    }

    // 检查middle[i]是否存在且有效
    const middleValue = middle[i];
    if (middleValue === undefined || middleValue === null || isNaN(middleValue)) {
      upper.push(NaN);
      lower.push(NaN);
      continue;
    }

    let sum = 0;
    for (let j = 0; j < period; j++) {
      const diff = data[i - j].close - middleValue;
      sum += diff * diff;
    }
    const stdDev = Math.sqrt(sum / period);

    upper.push(middleValue + (stdDev * multiplier));
    lower.push(middleValue - (stdDev * multiplier));
  }

  return { upper, middle, lower };
};
