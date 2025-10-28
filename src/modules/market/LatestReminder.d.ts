import type { LatestReminderData } from '@/modules/market/latestReminderParser';
export interface LatestReminderProps {
    data?: LatestReminderData;
    importance?: string;
    date?: string;
    source?: string;
}
export declare function useLatestReminder(props: LatestReminderProps): {
    hasStructuredData: import("vue").ComputedRef<boolean | undefined>;
    getImportanceType: (importance: string) => string;
    getImportanceText: (importance: string) => string;
    formatDate: (d: any) => string;
};
