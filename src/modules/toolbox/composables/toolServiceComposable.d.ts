import { Ref, UnwrapRef } from 'vue'

// 工具服务状态
interface ToolServiceState {
  // 计算器相关
  compoundInterest: {
    principal: number
    rate: number
    time: number
    compoundFrequency: number
    result: {
      futureValue: number
      interestEarned: number
    } | null
  }
  
  roi: {
    initialInvestment: number
    finalValue: number
    result: number | null
  }
  
  annualizedReturn: {
    initialInvestment: number
    finalValue: number
    years: number
    result: number | null
  }
  
  valueAtRisk: {
    portfolioValue: number
    confidenceLevel: number
    volatility: number
    timeHorizon: number
    result: number | null
  }
  
  sharpeRatio: {
    portfolioReturn: number
    riskFreeRate: number
    portfolioVolatility: number
    result: number | null
  }
  
  maxDrawdown: {
    values: number[]
    result: {
      maxDrawdown: number
      peakIndex: number
      troughIndex: number
    } | null
  }
}

export function useToolService(): {
  // 状态
  state: UnwrapRef<ToolServiceState>
  loading: Ref<boolean>
  error: Ref<string | null>
  
  // 计算方法
  calculateCompoundInterest: () => void
  calculateRoi: () => void
  calculateAnnualizedReturn: () => void
  calculateValueAtRisk: () => void
  calculateSharpeRatio: () => void
  calculateMaxDrawdown: () => void
  
  // 其他方法
  resetCalculations: () => void
  initializeCalculations: () => void
}