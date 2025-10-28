export interface CompanyEvent {
    id: string;
    date: string;
    title: string;
    content: string;
    type: '公告' | '重大事项' | '财务报告' | '股东大会' | '投资事项' | '股权变动' | '其他';
    importance: '高' | '中' | '低';
    source: string;
    url?: string;
}
export interface CompanyEventsData {
    events: CompanyEvent[];
    total: number;
    hasMore: boolean;
}
export interface CompanyEventsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface CompanyEventsListProps {
    data: CompanyEvent[];
    loading: boolean;
    error?: string | null;
}
export interface CompanyEventItemProps {
    event: CompanyEvent;
}
export interface CompanyEventsStats {
    total: number;
    byType: Record<string, number>;
    byImportance: Record<string, number>;
}
