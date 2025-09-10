/**
 * MACD指标计算工具函数
 */

import { calculateEMA } from './emaCalculations';

// 计算MACD
export const calculateMACD = (data: any[], fastPeriod: number, slowPeriod: number, signalPeriod: number): { dif: number[], dea: number[], bar: number[] } => {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);
  const dif: number[] = [];

  for (let i = 0; i < data.length; i++) {
    dif.push(fastEMA[i] - slowEMA[i]);
  }

  const dea = calculateEMA(dif.map((value) => ({ close: value })), signalPeriod);
  const bar: number[] = [];

  for (let i = 0; i < dif.length; i++) {
    bar.push((dif[i] - dea[i]) * 2);
  }

  return { dif, dea, bar };
};
