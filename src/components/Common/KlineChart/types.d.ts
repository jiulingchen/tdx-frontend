import type { Schemas } from '@/types/generated/api-types';
export interface KlineChartProps {
    symbol?: string;
    name?: string;
    market?: 'SH' | 'SZ';
    kCategory?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';
    kAdjust?: 'none' | 'qfq' | 'hfq';
    bars?: Schemas.Bar[];
    isDark?: boolean;
    enableRealtime?: boolean;
}
export interface KlineChartEmits {
    (e: 'update:kCategory', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void;
    (e: 'fetch-kline', symbol: string, market: string, category: string, adjust: string): void;
}
export interface PeriodSelectorProps {
    modelValue?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month';
}
export interface PeriodSelectorEmits {
    (e: 'update:modelValue', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void;
    (e: 'change', value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'): void;
}
