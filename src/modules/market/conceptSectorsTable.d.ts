export interface ConceptItem {
    name: string;
    code?: string;
    description: string;
    importance?: 'high' | 'medium' | 'low';
    category?: string;
}
export interface ConceptSectorsTableProps {
    data?: ConceptItem[];
    showExport?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
}
export declare function useConceptSectorsTable(props: ConceptSectorsTableProps): {
    loading: import("vue").Ref<boolean, boolean>;
    refreshTimer: import("vue").Ref<number | null, number | null>;
    conceptData: import("vue").ComputedRef<ConceptItem[]>;
    exportData: () => void;
    generateCSV: () => string;
    refreshData: () => Promise<void>;
    startAutoRefresh: () => void;
    stopAutoRefresh: () => void;
};
