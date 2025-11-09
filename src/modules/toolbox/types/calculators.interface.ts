/**
 * 计算器接口定义
 * 用于依赖注入，实现解耦
 */

export interface ICalculators {
  compoundInterestCalculator(params: {
    principal: number
    rate: number
    time: number
    compoundFrequency?: number
  }): { futureValue: number; interestEarned: number }

  roiCalculator(params: {
    initialInvestment: number
    finalValue: number
  }): number

  annualizedReturnCalculator(params: {
    initialInvestment: number
    finalValue: number
    years: number
  }): number

  valueAtRiskCalculator(params: {
    portfolioValue: number
    confidenceLevel?: number
    volatility: number
    timeHorizon?: number
  }): number

  sharpeRatioCalculator(params: {
    portfolioReturn: number
    riskFreeRate: number
    portfolioVolatility: number
  }): number

  maxDrawdownCalculator(values: number[]): {
    maxDrawdown: number
    peakIndex: number
    troughIndex: number
  }
}

