export interface LatestEventsProps {
    data: {
        title?: string;
        announcements?: string[];
        reports?: string[];
        dividends?: string[];
        specials?: string[];
    };
}
export declare function useLatestEvents(_props: LatestEventsProps): {};
