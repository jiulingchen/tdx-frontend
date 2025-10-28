/**
 * MACD指标计算工具函数
 */

import {calculateEMA} from './emaCalculations';

// 计算MACD
export const calculateMACD = (data: any[], fastPeriod: number, slowPeriod: number, signalPeriod: number): { dif: number[], dea: number[], bar: number[] } => {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);
  const dif: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const fastValue = fastEMA[i];
    const slowValue = slowEMA[i];
    if (fastValue !== undefined && slowValue !== undefined) {
      dif.push(fastValue - slowValue);
    } else {
      dif.push(0); // 如果任一值为undefined，使用0作为默认值
    }
  }

  const dea = calculateEMA(dif.map((value) => ({ close: value })), signalPeriod);
  const bar: number[] = [];

  for (let i = 0; i < dif.length; i++) {
    const difValue = dif[i];
    const deaValue = dea[i];
    if (difValue !== undefined && deaValue !== undefined) {
      bar.push((difValue - deaValue) * 2);
    } else {
      bar.push(0); // 如果任一值为undefined，使用0作为默认值
    }
  }

  return { dif, dea, bar };
};
