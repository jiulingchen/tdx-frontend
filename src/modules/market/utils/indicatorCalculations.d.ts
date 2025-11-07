import type { Schemas } from '@/types/generated/api-types';
type Bar = Schemas.Bar;
export declare function calculateSMA(bars: Bar[], period: number): number[];
export declare function calculateEMA(bars: Bar[], period: number): number[];
export declare function calculateBOLL(bars: Bar[], period: number, multiplier: number): {
    upper: number[];
    middle: number[];
    lower: number[];
};
export declare function calculateMACD(bars: Bar[], fastPeriod: number, slowPeriod: number, signalPeriod: number): {
    macd: number[];
    signal: number[];
    histogram: number[];
};
export declare function calculateRSI(bars: Bar[], period: number): number[];
export {};
