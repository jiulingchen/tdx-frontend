// 技术指标计算工具函数
import type { Bar } from '../modules/market'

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
      sum += bars[i - j].close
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
    if (i === 0) {
      result.push(bars[i].close)
    } else {
      const ema = bars[i].close * multiplier + result[i - 1] * (1 - multiplier)
      result.push(ema)
    }
  }
  return result
}

// 计算布林带 (BOLL)
export function calculateBOLL(bars: Bar[], period: number, multiplier: number): { upper: number[]; middle: number[]; lower: number[] } {
  const middle = calculateSMA(bars, period)
  const upper: number[] = []
  const lower: number[] = []
  
  for (let i = 0; i < bars.length; i++) {
    if (i < period - 1) {
      upper.push(NaN)
      lower.push(NaN)
      continue
    }
    
    let sum = 0
    for (let j = 0; j < period; j++) {
      const diff = bars[i - j].close - middle[i]
      sum += diff * diff
    }
    const stdDev = Math.sqrt(sum / period)
    
    upper.push(middle[i] + multiplier * stdDev)
    lower.push(middle[i] - multiplier * stdDev)
  }
  
  return { upper, middle, lower }
}

// 计算MACD指标
export function calculateMACD(bars: Bar[], fastPeriod: number, slowPeriod: number, signalPeriod: number): { 
  macd: number[]; 
  signal: number[]; 
  histogram: number[] 
} {
  const fastEMA = calculateEMA(bars, fastPeriod)
  const slowEMA = calculateEMA(bars, slowPeriod)
  
  const macd: number[] = []
  for (let i = 0; i < bars.length; i++) {
    macd.push(fastEMA[i] - slowEMA[i])
  }
  
  const signal = calculateEMA(macd.map((_, i) => ({ 
    symbol: 'MACD', 
    market: 'SZ' as const, 
    category: 'signal', 
    time: new Date().toISOString(), 
    open: macd[i], 
    high: macd[i], 
    low: macd[i], 
    close: macd[i], 
    volume: 0, 
    amount: 0 
  })), signalPeriod)
  
  const histogram: number[] = []
  for (let i = 0; i < macd.length; i++) {
    histogram.push(macd[i] - signal[i])
  }
  
  return { macd, signal, histogram }
}

// 计算相对强弱指数 (RSI)
export function calculateRSI(bars: Bar[], period: number): number[] {
  const result: number[] = []
  let gains = 0
  let losses = 0
  
  for (let i = 0; i < bars.length; i++) {
    if (i === 0) {
      result.push(NaN)
      continue
    }
    
    const change = bars[i].close - bars[i - 1].close
    if (change > 0) {
      gains += change
    } else {
      losses -= change
    }
    
    if (i < period) {
      result.push(NaN)
    } else {
      if (i === period) {
        gains /= period
        losses /= period
      } else {
        gains = (gains * (period - 1) + Math.max(change, 0)) / period
        losses = (losses * (period - 1) + Math.max(-change, 0)) / period
      }
      
      const rs = gains / losses
      result.push(100 - 100 / (1 + rs))
    }
  }
  
  return result
}