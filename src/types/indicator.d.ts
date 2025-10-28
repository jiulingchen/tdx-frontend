export interface MAConfig {
    enabled: boolean;
    p1: number;
    p2: number;
    p3: number;
    p4: number;
}
export interface EMAConfig {
    enabled: boolean;
    p: number;
}
export interface BOLLConfig {
    enabled: boolean;
    p: number;
    k: number;
}
export interface MACDConfig {
    enabled: boolean;
    fast: number;
    slow: number;
    signal: number;
}
export interface RSIConfig {
    enabled: boolean;
    p: number;
}
export interface IndicatorConfig {
    ma: MAConfig;
    ema: EMAConfig;
    boll: BOLLConfig;
    macd: MACDConfig;
    rsi: RSIConfig;
}
export declare const defaultIndicatorConfig: IndicatorConfig;
