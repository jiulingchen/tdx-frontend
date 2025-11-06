/**
 * 工具箱计算器工具函数
 */

// 复利计算器
export function compoundInterestCalculator({
  principal,
  rate,
  time,
  compoundFrequency = 1
}: {
  principal: number;
  rate: number;
  time: number;
  compoundFrequency?: number;
}): { 
  futureValue: number; 
  interestEarned: number;
} {
  // 公式: A = P(1 + r/n)^(nt)
  const futureValue = principal * Math.pow(1 + (rate / compoundFrequency), compoundFrequency * time);
  const interestEarned = futureValue - principal;
  
  return {
    futureValue: parseFloat(futureValue.toFixed(2)),
    interestEarned: parseFloat(interestEarned.toFixed(2))
  };
}

// 投资回报率计算器
export function roiCalculator({
  initialInvestment,
  finalValue
}: {
  initialInvestment: number;
  finalValue: number;
}): number {
  // 公式: ROI = (Final Value - Initial Investment) / Initial Investment * 100
  const roi = ((finalValue - initialInvestment) / initialInvestment) * 100;
  return parseFloat(roi.toFixed(2));
}

// 年化收益率计算器
export function annualizedReturnCalculator({
  initialInvestment,
  finalValue,
  years
}: {
  initialInvestment: number;
  finalValue: number;
  years: number;
}): number {
  // 公式: Annualized Return = (Final Value / Initial Investment)^(1/years) - 1
  const annualizedReturn = Math.pow(finalValue / initialInvestment, 1 / years) - 1;
  return parseFloat((annualizedReturn * 100).toFixed(2));
}

// 风险价值计算器 (简化版)
export function valueAtRiskCalculator({
  portfolioValue,
  confidenceLevel = 95,
  volatility,
  timeHorizon = 1
}: {
  portfolioValue: number;
  confidenceLevel?: number;
  volatility: number;
  timeHorizon?: number;
}): number {
  // 简化计算，使用正态分布的分位数
  const zScore = confidenceLevel === 95 ? 1.645 : confidenceLevel === 99 ? 2.326 : 1.645;
  const varValue = portfolioValue * zScore * volatility * Math.sqrt(timeHorizon);
  return parseFloat(varValue.toFixed(2));
}

// 夏普比率计算器
export function sharpeRatioCalculator({
  portfolioReturn,
  riskFreeRate,
  portfolioVolatility
}: {
  portfolioReturn: number;
  riskFreeRate: number;
  portfolioVolatility: number;
}): number {
  // 公式: Sharpe Ratio = (Portfolio Return - Risk Free Rate) / Portfolio Volatility
  const sharpeRatio = (portfolioReturn - riskFreeRate) / portfolioVolatility;
  return parseFloat(sharpeRatio.toFixed(2));
}

// 最大回撤计算器
export function maxDrawdownCalculator(values: number[]): {
  maxDrawdown: number;
  peakIndex: number;
  troughIndex: number;
} {
  if (!values || values.length === 0) {
    return { maxDrawdown: 0, peakIndex: 0, troughIndex: 0 };
  }
  
  let peak = values[0];
  let maxDrawdown = 0;
  let peakIndex = 0;
  let troughIndex = 0;
  
  for (let i = 0; i < values.length; i++) {
    if (values[i]! > peak!) {
      peak = values[i]!;
      peakIndex = i;
    }
    
    const drawdown = (peak! - values[i]!) / peak!;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
      troughIndex = i;
    }
  }
  
  return {
    maxDrawdown: parseFloat((maxDrawdown * 100).toFixed(2)),
    peakIndex,
    troughIndex
  };
}