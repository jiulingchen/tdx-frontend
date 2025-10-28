export interface EarningsPerShareProps {
    data: {
        title?: string;
        headers: string[];
        rows: any[];
    };
}
export declare function useEarningsPerShare(props: EarningsPerShareProps): {
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "" | "num-down" | "num-up";
    formatCell: (cell: any) => any;
    onRowClick: (row: any[], index: number) => void;
};
