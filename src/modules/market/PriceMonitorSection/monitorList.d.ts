interface MonitoredSymbol {
    symbol: string;
    market: 'SH' | 'SZ';
}
export interface MonitorListProps {
    monitoredSymbols?: MonitoredSymbol[];
    autoRefreshInterval?: number;
}
export declare function useMonitorList(_props: MonitorListProps, emit: any): {
    onAddSymbol: () => void;
    onRemoveSymbol: (symbol: string) => void;
};
export {};
