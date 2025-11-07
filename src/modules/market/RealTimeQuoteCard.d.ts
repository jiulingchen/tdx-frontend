import type { Schemas } from '@/types/generated/api-types';
interface RealTimeQuoteCardProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    autoRefreshInterval?: number;
    showRefreshControls?: boolean;
}
declare const _default: {
    useRealTimeQuoteCard: (props: RealTimeQuoteCardProps) => {
        loading: import("vue").Ref<boolean, boolean>;
        error: import("vue").Ref<string | null, string | null>;
        autoRefresh: import("vue").Ref<boolean, boolean>;
        refreshTimer: import("vue").Ref<number | null, number | null>;
        stockName: import("vue").Ref<string, string>;
        quote: import("vue").ComputedRef<Schemas.Quote | undefined>;
        displayName: import("vue").ComputedRef<any>;
        priceChangeClass: import("vue").ComputedRef<"" | "neutral" | "positive" | "negative">;
        priceAnimationClass: import("vue").Ref<string, string>;
        fetchStockName: () => Promise<void>;
        fetchQuote: () => Promise<void>;
        refreshQuote: () => void;
        toggleAutoRefresh: (enabled: boolean) => void;
        startAutoRefresh: () => void;
        stopAutoRefresh: () => void;
        formatPrice: (price: number) => string;
        formatChange: (change: number) => string;
        formatChangePercent: (current: number, previous: number) => string;
        formatVolume: (volume: number) => string;
        formatAmount: (amount: number) => string;
        formatTimestamp: (timestamp: string) => string;
    };
    defaultProps: {
        symbol: string;
        market: string;
        autoRefreshInterval: number;
        showRefreshControls: boolean;
    };
};
export default _default;
export type { RealTimeQuoteCardProps };
