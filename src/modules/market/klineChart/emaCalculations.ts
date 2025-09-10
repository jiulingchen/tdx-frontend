/**
 * EMA指标计算工具函数
 */

// 计算EMA指数移动平均线
export const calculateEMA = (data: any[], period: number): number[] => {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      result.push(data[i].close);
    } else {
      result.push(data[i].close * multiplier + result[i - 1] * (1 - multiplier));
    }
  }
  return result;
};
