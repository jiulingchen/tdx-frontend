/**
 * K线图缺口检测算法
 */

// 定义缺口数据类型
export interface GapData {
  startIndex: number;
  endIndex: number;
  low: number;
  high: number;
  type: 'up' | 'down';
  size: number; // 缺口大小
  strength: 'weak' | 'medium' | 'strong'; // 缺口强度
}

// 根据K线周期判断是否为分钟级别
export const isMinuteLevel = (category: string): boolean => {
  return ['1m', '5m', '15m', '30m', '60m'].includes(category);
};

// 根据K线周期判断是否为日级别及以上
export const isDayLevelOrAbove = (category: string): boolean => {
  return ['day', 'week', 'month'].includes(category);
};

// 优化的缺口检测算法
export const detectGaps = (bars: any[], category: string): GapData[] => {
  if (!bars || bars.length < 2) {
    return [];
  }

  const gaps: GapData[] = [];

  // 根据周期类型调整缺口检测的敏感度
  // 对于ETF，使用更宽松的阈值，因为ETF价格波动可能较小
  let gapThreshold: number;
  let minGapSize: number;

  if (isMinuteLevel(category)) {
    // 分钟级别使用更小的阈值
    gapThreshold = 0.0003; // 降低阈值，更容易检测到缺口
    minGapSize = 0.001; // 降低最小缺口大小
  } else if (category === 'month') {
    // 月K线使用更严格的阈值，因为价格波动更大
    gapThreshold = 0.0005; // 降低阈值
    minGapSize = 0.01; // 降低最小缺口大小
  } else if (isDayLevelOrAbove(category)) {
    // 日K和周K使用中等阈值，对ETF更宽松
    gapThreshold = 0.00005; // 大幅降低阈值，更容易检测到缺口
    minGapSize = 0.005; // 降低最小缺口大小
  } else {
    // 其他情况使用默认值
    gapThreshold = 0.0002; // 降低阈值
    minGapSize = 0.005; // 降低最小缺口大小
  }

  for (let i = 1; i < bars.length; i++) {
    const prevBar = bars[i - 1];
    const currentBar = bars[i];

    // 确保数据有效
    if (!prevBar || !currentBar ||
        prevBar.high === undefined || prevBar.low === undefined ||
        currentBar.high === undefined || currentBar.low === undefined) {
      continue;
    }

    // 向上缺口：当前K线的最低价高于前一根K线的最高价
    if (currentBar.low > prevBar.high) {
      const gapSize = currentBar.low - prevBar.high;
      const avgPrice = (prevBar.high + currentBar.low) / 2;
      const gapRatio = gapSize / avgPrice;
      
      // 根据周期类型判断是否为有效缺口
      // 检查两个条件：1. 缺口大小超过阈值（相对价格） 2. 缺口大小超过最小缺口大小（绝对价格）
      // 对于ETF，使用更宽松的条件
      const thresholdCheck = gapRatio > gapThreshold || gapSize > gapThreshold * avgPrice;
      const minSizeCheck = gapSize > minGapSize;
      
      if (thresholdCheck && minSizeCheck) {
        // 向右延展缺口区域，直到有价格填补缺口
        let endIndex = bars.length - 1;

        // 向右查找缺口是否被填补
        for (let j = i + 1; j < bars.length; j++) {
          // 如果当前K线的最低价低于或等于前一个K线的最高价，则缺口被填补
          if (bars[j].low <= prevBar.high) {
            endIndex = j - 1;
            break;
          }
        }

        // 计算缺口强度
        let strength: 'weak' | 'medium' | 'strong' = 'weak';
        const avgPrice = (prevBar.high + currentBar.low) / 2;
        const gapRatio = gapSize / avgPrice;

        if (gapRatio > 0.03) {
          strength = 'strong';
        } else if (gapRatio > 0.015) {
          strength = 'medium';
        }

        const gapData = {
          startIndex: i - 1,
          endIndex: endIndex,
          low: prevBar.high,
          high: currentBar.low,
          type: 'up' as const,
          size: gapSize,
          strength
        };

        gaps.push(gapData);
      }
    }
    // 向下缺口：当前K线的最高价低于前一根K线的最低价
    else if (currentBar.high < prevBar.low) {
      const gapSize = prevBar.low - currentBar.high;
      const avgPrice = (prevBar.low + currentBar.high) / 2;
      const gapRatio = gapSize / avgPrice;
      
      // 根据周期类型判断是否为有效缺口
      // 检查两个条件：1. 缺口大小超过阈值（相对价格） 2. 缺口大小超过最小缺口大小（绝对价格）
      // 对于ETF，使用更宽松的条件
      const thresholdCheck = gapRatio > gapThreshold || gapSize > gapThreshold * avgPrice;
      const minSizeCheck = gapSize > minGapSize;
      
      if (thresholdCheck && minSizeCheck) {
        // 向右延展缺口区域，直到有价格填补缺口
        let endIndex = bars.length - 1;

        // 向右查找缺口是否被填补
        for (let j = i + 1; j < bars.length; j++) {
          // 如果当前K线的最高价高于或等于前一个K线的最低价，则缺口被填补
          if (bars[j].high >= prevBar.low) {
            endIndex = j - 1;
            break;
          }
        }

        // 计算缺口强度
        let strength: 'weak' | 'medium' | 'strong' = 'weak';
        const avgPrice = (prevBar.low + currentBar.high) / 2;
        const gapRatio = gapSize / avgPrice;

        if (gapRatio > 0.03) {
          strength = 'strong';
        } else if (gapRatio > 0.015) {
          strength = 'medium';
        }

        const gapData = {
          startIndex: i - 1,
          endIndex: endIndex,
          low: currentBar.high,
          high: prevBar.low,
          type: 'down' as const,
          size: gapSize,
          strength
        };

        gaps.push(gapData);
      }
    }
  }

  return gaps;
};