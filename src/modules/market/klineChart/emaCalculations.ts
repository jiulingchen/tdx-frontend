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
      const previousEMA = result[i - 1];
      if (previousEMA !== undefined) {
        result.push(data[i].close * multiplier + previousEMA * (1 - multiplier));
      } else {
        // 如果前一个值不存在，使用当前收盘价作为EMA值
        result.push(data[i].close);
      }
    }
  }
  
  return result;
};
