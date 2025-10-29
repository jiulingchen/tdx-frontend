import type { SubjectChange } from '@/modules/market/utils/financialDataParser';
export interface SubjectChangesProps {
    loading?: boolean;
    changes?: SubjectChange[];
}
export declare function useSubjectChanges(props: SubjectChangesProps): {
    getChangeType: (type: string) => "warning" | "info" | "success" | "danger";
};
