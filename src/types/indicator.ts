// 指标配置类型定义
export interface MAConfig {
  enabled: boolean
  p1: number
  p2: number
  p3: number
  p4: number
}

export interface EMAConfig {
  enabled: boolean
  p: number
}

export interface BOLLConfig {
  enabled: boolean
  p: number
  k: number
}

export interface MACDConfig {
  enabled: boolean
  fast: number
  slow: number
  signal: number
}

export interface RSIConfig {
  enabled: boolean
  p: number
}

export interface IndicatorConfig {
  ma: MAConfig
  ema: EMAConfig
  boll: BOLLConfig
  macd: MACDConfig
  rsi: RSIConfig
}

export const defaultIndicatorConfig: IndicatorConfig = {
  ma: { enabled: true, p1: 5, p2: 10, p3: 20, p4: 60 },
  ema: { enabled: false, p: 20 },
  boll: { enabled: false, p: 20, k: 2 },
  macd: { enabled: false, fast: 12, slow: 26, signal: 9 },
  rsi: { enabled: false, p: 14 }
}