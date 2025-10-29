export interface TableState {
    page: number;
    pageSize: number;
    total: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    filters: Record<string, any>;
}
export interface UseTableOptions<T> {
    initialPageSize?: number;
    initialFilters?: Record<string, any>;
    loader: (params: {
        page: number;
        pageSize: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        filters: Record<string, any>;
    }) => Promise<{
        items: T[];
        total: number;
    }>;
}
export declare function useTable<T = any>(options: UseTableOptions<T>): {
    state: {
        page: number;
        pageSize: number;
        total: number;
        sortBy?: string | undefined;
        sortOrder?: "asc" | "desc" | undefined;
        filters: Record<string, any>;
    };
    loading: import("vue").Ref<boolean, boolean>;
    rows: import("vue").Ref<import("@vue/reactivity").UnwrapRefSimple<T>[], T[] | import("@vue/reactivity").UnwrapRefSimple<T>[]>;
    error: import("vue").Ref<any, any>;
    setPage: (page: number) => number;
    setPageSize: (size: number) => void;
    setSort: (by?: string, order?: "asc" | "desc") => void;
    setFilters: (filters: Record<string, any>) => void;
    load: () => Promise<void>;
};
