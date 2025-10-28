interface KeyIndicatorsTableData {
    [key: string]: any;
}
interface KeyIndicatorsTableProps {
    data: KeyIndicatorsTableData;
}
export interface KeyIndicatorsTableReturn {
    isNumeric: (value: any) => boolean;
    classifyNumeric: (value: any) => string;
    formatValue: (value: any) => string;
}
export declare function useKeyIndicatorsTable(_props: KeyIndicatorsTableProps): KeyIndicatorsTableReturn;
export {};
