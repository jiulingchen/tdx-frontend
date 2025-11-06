/**
 * 工具箱计算器工具函数类型定义
 */

// 复利计算器
export function compoundInterestCalculator({
  principal,
  rate,
  time,
  compoundFrequency
}: {
  principal: number;
  rate: number;
  time: number;
  compoundFrequency?: number;
}): { 
  futureValue: number; 
  interestEarned: number;
};

// 投资回报率计算器
export function roiCalculator({
  initialInvestment,
  finalValue
}: {
  initialInvestment: number;
  finalValue: number;
}): number;

// 年化收益率计算器
export function annualizedReturnCalculator({
  initialInvestment,
  finalValue,
  years
}: {
  initialInvestment: number;
  finalValue: number;
  years: number;
}): number;

// 风险价值计算器 (简化版)
export function valueAtRiskCalculator({
  portfolioValue,
  confidenceLevel,
  volatility,
  timeHorizon
}: {
  portfolioValue: number;
  confidenceLevel?: number;
  volatility: number;
  timeHorizon?: number;
}): number;

// 夏普比率计算器
export function sharpeRatioCalculator({
  portfolioReturn,
  riskFreeRate,
  portfolioVolatility
}: {
  portfolioReturn: number;
  riskFreeRate: number;
  portfolioVolatility: number;
}): number;

// 最大回撤计算器
export function maxDrawdownCalculator(values: number[]): {
  maxDrawdown: number;
  peakIndex: number;
  troughIndex: number;
};