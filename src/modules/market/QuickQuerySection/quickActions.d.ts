interface QuickItem {
    symbol: string;
    market: 'SH' | 'SZ';
    name: string;
}
export interface QuickActionsProps {
    quickItems?: QuickItem[];
}
export declare function useQuickActions(_props: QuickActionsProps, emit: any): {
    onQuickSelect: (symbol: string, market: "SH" | "SZ") => void;
};
export {};
