export interface StockTableProps {
    items?: any[];
    loading?: boolean;
}
export declare function useStockTable(props: StockTableProps, emit: any): {
    tableRowClassName: (row: any) => "even-row" | "odd-row";
    onViewDetails: (stock: any) => void;
};
