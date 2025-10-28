export interface PaginationProps {
    page?: number;
    pageSize?: number;
    total?: number;
}
export declare function usePagination(_props: PaginationProps, emit: any): {
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
};
