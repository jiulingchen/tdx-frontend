export interface EarningsPerShareProps {
    data: {
        title?: string;
        headers: string[];
        rows: any[];
    };
}
export declare function useEarningsPerShare(_props: EarningsPerShareProps): {
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "" | "num-down" | "num-up";
    formatCell: (cell: any) => any;
    onRowClick: (_row: any[], _index: number) => void;
};
