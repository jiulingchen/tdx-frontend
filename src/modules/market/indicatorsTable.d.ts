export interface IndicatorsTableProps {
    table?: {
        title?: string;
        headers: string[];
        rows: any[];
    };
}
export declare function useIndicatorsTable(_props: IndicatorsTableProps): {
    isNumeric: (val: unknown) => boolean;
    classify: (val: unknown) => "num num-down" | "num num-up" | "num";
};
