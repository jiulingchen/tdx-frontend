interface EarningsPerShareData {
    [key: string]: any;
}
interface EarningsPerShareProps {
    data: EarningsPerShareData;
}
export interface EarningsPerShareReturn {
    isNumeric: (value: any) => boolean;
    classifyNumeric: (value: any) => string;
    formatCell: (value: any) => string;
    onRowClick: (row: any, index: number) => void;
}
export declare function useEarningsPerShare(_props: EarningsPerShareProps): EarningsPerShareReturn;
export {};
