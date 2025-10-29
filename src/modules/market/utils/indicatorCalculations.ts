// 技术指标计算工具函数
import type { Schemas } from '@/types/generated/api-types'

type Bar = Schemas.Bar

// 计算简单移动平均线 (SMA)
export function calculateSMA(bars: Bar[], period: number): number[] {
  const result: number[] = []
  for (let i = 0; i < bars.length; i++) {
    if (i < period - 1) {
      result.push(NaN)
      continue
    }
    let sum = 0
    for (let j = 0; j < period; j++) {
      const bar = bars[i - j];
      if (bar) {
        sum += bar.close;
      }
    }
    result.push(sum / period)
  }
  return result
}

// 计算指数移动平均线 (EMA)
export function calculateEMA(bars: Bar[], period: number): number[] {
  const result: number[] = []
  const multiplier = 2 / (period + 1)

  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    if (!bar) {
      result.push(NaN);
      continue;
    }
    
    if (i === 0) {
      result.push(bar.close);
    } else {
      const prevEma = result[i - 1];
      if (prevEma !== undefined) {
        const ema = bar.close * multiplier + prevEma * (1 - multiplier);
        result.push(ema);
      } else {
        result.push(NaN);
      }
    }
  }
  return result;
}

// 计算布林带 (BOLL)
export function calculateBOLL(bars: Bar[], period: number, multiplier: number): { upper: number[]; middle: number[]; lower: number[] } {
  const middle = calculateSMA(bars, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < bars.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
      continue;
    }

    const middleValue = middle[i];
    if (middleValue === undefined || isNaN(middleValue)) {
      upper.push(NaN);
      lower.push(NaN);
      continue;
    }

    let sum = 0;
    for (let j = 0; j < period; j++) {
      const bar = bars[i - j];
      if (bar) {
        const diff = bar.close - middleValue;
        sum += diff * diff;
      }
    }
    const stdDev = Math.sqrt(sum / period);

    upper.push(middleValue + multiplier * stdDev);
    lower.push(middleValue - multiplier * stdDev);
  }

  return { upper, middle, lower };
}

// 计算MACD指标
export function calculateMACD(bars: Bar[], fastPeriod: number, slowPeriod: number, signalPeriod: number): {
  macd: number[];
  signal: number[];
  histogram: number[]
} {
  const fastEMA = calculateEMA(bars, fastPeriod);
  const slowEMA = calculateEMA(bars, slowPeriod);

  const macd: number[] = [];
  for (let i = 0; i < bars.length; i++) {
    const fast = fastEMA[i];
    const slow = slowEMA[i];
    if (fast !== undefined && slow !== undefined) {
      macd.push(fast - slow);
    } else {
      macd.push(NaN);
    }
  }

  const signalBars = macd.map((value) => ({
    symbol: 'MACD',
    market: 'SZ' as const,
    category: 'signal',
    time: new Date().toISOString(),
    open: value,
    high: value,
    low: value,
    close: value,
    volume: 0,
    amount: 0
  }));
  
  const signal = calculateEMA(signalBars.map(bar => bar as unknown as Bar), signalPeriod);

  const histogram: number[] = [];
  for (let i = 0; i < macd.length; i++) {
    const macdValue = macd[i];
    const signalValue = signal[i];
    if (macdValue !== undefined && signalValue !== undefined) {
      histogram.push(macdValue - signalValue);
    } else {
      histogram.push(NaN);
    }
  }

  return { macd, signal, histogram };
}

// 计算相对强弱指数 (RSI)
export function calculateRSI(bars: Bar[], period: number): number[] {
  const result: number[] = [];
  let gains = 0;
  let losses = 0;

  if (bars.length === 0) return result;

  // 初始化第一个值为NaN
  result.push(NaN);

  for (let i = 1; i < bars.length; i++) {
    const currentBar = bars[i];
    const previousBar = bars[i - 1];
    
    if (!currentBar || !previousBar) {
      result.push(NaN);
      continue;
    }

    const change = currentBar.close - previousBar.close;
    if (change > 0) {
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

      const rs = losses !== 0 ? gains / losses : 0;
      result.push(100 - 100 / (1 + rs));
    }
  }

  return result;
}
