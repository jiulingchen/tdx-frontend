export interface KeyIndicatorsTableProps {
    data: {
        title?: string;
        headers: string[];
        rows: any[];
    };
}
export declare function useKeyIndicatorsTable(_props: KeyIndicatorsTableProps): {
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "" | "num-down" | "num-up";
    formatValue: (val: any) => any;
};
