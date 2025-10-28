import type { CompanyEventsData, CompanyEventsProps, CompanyEvent } from './types/companyEventsTypes';
/**
 * 公司大事数据管理 - 性能优化版
 */
export declare function useCompanyEvents(props: CompanyEventsProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        events: {
            id: string;
            date: string;
            title: string;
            content: string;
            type: "\u516C\u544A" | "\u91CD\u5927\u4E8B\u9879" | "\u8D22\u52A1\u62A5\u544A" | "\u80A1\u4E1C\u5927\u4F1A" | "\u6295\u8D44\u4E8B\u9879" | "\u80A1\u6743\u53D8\u52A8" | "\u5176\u4ED6";
            importance: "\u9AD8" | "\u4E2D" | "\u4F4E";
            source: string;
            url?: string | undefined;
        }[];
        total: number;
        hasMore: boolean;
    } | null, CompanyEventsData | {
        events: {
            id: string;
            date: string;
            title: string;
            content: string;
            type: "\u516C\u544A" | "\u91CD\u5927\u4E8B\u9879" | "\u8D22\u52A1\u62A5\u544A" | "\u80A1\u4E1C\u5927\u4F1A" | "\u6295\u8D44\u4E8B\u9879" | "\u80A1\u6743\u53D8\u52A8" | "\u5176\u4ED6";
            importance: "\u9AD8" | "\u4E2D" | "\u4F4E";
            source: string;
            url?: string | undefined;
        }[];
        total: number;
        hasMore: boolean;
    } | null>;
    eventsByType: import("vue").ComputedRef<Record<string, CompanyEvent[]>>;
    eventsByImportance: import("vue").ComputedRef<Record<string, CompanyEvent[]>>;
    stats: import("vue").ComputedRef<any>;
    fetchData: () => Promise<void>;
};
