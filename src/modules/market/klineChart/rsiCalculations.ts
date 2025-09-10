/**
 * RSI指标计算工具函数
 */

// 计算RSI相对强弱指数
export const calculateRSI = (data: any[], period: number): number[] => {
  const result: number[] = [];
  let gains = 0;
  let losses = 0;

  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      result.push(NaN);
      continue;
    }

    const change = data[i].close - data[i - 1].close;
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }

    if (i < period) {
      result.push(NaN);
    } else {
      if (i === period) {
        gains /= period;
        losses /= period;
      } else {
        gains = (gains * (period - 1) + Math.max(change, 0)) / period;
        losses = (losses * (period - 1) + Math.max(-change, 0)) / period;
      }

      const rs = losses === 0 ? 100 : gains / losses;
      result.push(100 - (100 / (1 + rs)));
    }
  }

  return result;
};
