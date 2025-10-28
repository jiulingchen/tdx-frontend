export interface DragonTigerListProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface DragonTigerListApiResponse {
    symbol: string;
    market: string;
    items: Array<{
        content: string;
        timestamp?: string;
    }>;
}
