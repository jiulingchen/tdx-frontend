interface LatestEventsData {
    [key: string]: any;
}
interface LatestEventsProps {
    data: LatestEventsData;
}
export interface LatestEventsReturn {
    formatEventContent: (content: string) => {
        date: string;
        content: string;
    };
}
export declare function useLatestEvents(_props: LatestEventsProps): LatestEventsReturn;
export {};
