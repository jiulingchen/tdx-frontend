export declare function useToolService(): {
    state: {
        compoundInterest: {
            principal: number;
            rate: number;
            time: number;
            compoundFrequency: number;
            result: {
                futureValue: number;
                interestEarned: number;
            } | null;
        };
        roi: {
            initialInvestment: number;
            finalValue: number;
            result: number | null;
        };
        annualizedReturn: {
            initialInvestment: number;
            finalValue: number;
            years: number;
            result: number | null;
        };
        valueAtRisk: {
            portfolioValue: number;
            confidenceLevel: number;
            volatility: number;
            timeHorizon: number;
            result: number | null;
        };
        sharpeRatio: {
            portfolioReturn: number;
            riskFreeRate: number;
            portfolioVolatility: number;
            result: number | null;
        };
        maxDrawdown: {
            values: number[];
            result: {
                maxDrawdown: number;
                peakIndex: number;
                troughIndex: number;
            } | null;
        };
    };
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    calculateCompoundInterest: () => void;
    calculateRoi: () => void;
    calculateAnnualizedReturn: () => void;
    calculateValueAtRisk: () => void;
    calculateSharpeRatio: () => void;
    calculateMaxDrawdown: () => void;
    resetCalculations: () => void;
    initializeCalculations: () => void;
};
