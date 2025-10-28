export interface Props {
    symbol?: string;
    market?: 'SH' | 'SZ';
}
export declare const defaultProps: {
    symbol: string;
    market: string;
};
export declare function useCompanyProfileSection(): {
    defaultProps: {
        symbol: string;
        market: string;
    };
};
