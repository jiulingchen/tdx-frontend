// K线相关类型定义
export interface IndConfig {
  name: string
  shortName: string
  category: 'trend' | 'oscillator' | 'volume' | 'other'
  params: number[]
  enabled: boolean
  color?: string
}

export const defaultInd: IndConfig[] = [
  { name: 'MA', shortName: 'MA', category: 'trend', params: [5, 10, 20, 30, 60], enabled: true },
  { name: 'EMA', shortName: 'EMA', category: 'trend', params: [5, 10, 20, 30, 60], enabled: false },
  { name: 'BOLL', shortName: 'BOLL', category: 'trend', params: [20, 2], enabled: false },
  { name: 'MACD', shortName: 'MACD', category: 'oscillator', params: [12, 26, 9], enabled: false },
  { name: 'RSI', shortName: 'RSI', category: 'oscillator', params: [6, 12, 24], enabled: false },
  { name: 'KDJ', shortName: 'KDJ', category: 'oscillator', params: [9, 3, 3], enabled: false },
  { name: 'WR', shortName: 'WR', category: 'oscillator', params: [10, 6], enabled: false },
  { name: 'CCI', shortName: 'CCI', category: 'oscillator', params: [14], enabled: false },
  { name: 'ROC', shortName: 'ROC', category: 'oscillator', params: [12, 6], enabled: false }
]