/**
 * 工具箱计算器工具函数
 */
export declare function compoundInterestCalculator({ principal, rate, time, compoundFrequency }: {
    principal: number;
    rate: number;
    time: number;
    compoundFrequency?: number;
}): {
    futureValue: number;
    interestEarned: number;
};
export declare function roiCalculator({ initialInvestment, finalValue }: {
    initialInvestment: number;
    finalValue: number;
}): number;
export declare function annualizedReturnCalculator({ initialInvestment, finalValue, years }: {
    initialInvestment: number;
    finalValue: number;
    years: number;
}): number;
export declare function valueAtRiskCalculator({ portfolioValue, confidenceLevel, volatility, timeHorizon }: {
    portfolioValue: number;
    confidenceLevel?: number;
    volatility: number;
    timeHorizon?: number;
}): number;
export declare function sharpeRatioCalculator({ portfolioReturn, riskFreeRate, portfolioVolatility }: {
    portfolioReturn: number;
    riskFreeRate: number;
    portfolioVolatility: number;
}): number;
export declare function maxDrawdownCalculator(values: number[]): {
    maxDrawdown: number;
    peakIndex: number;
    troughIndex: number;
};
