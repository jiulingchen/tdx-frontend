interface LatestRatingsData {
    [key: string]: any;
}
interface LatestRatingsProps {
    data: LatestRatingsData;
}
export interface LatestRatingsReturn {
    isNumeric: (value: any) => boolean;
    classifyNumeric: (value: any) => string;
    getRatingClass: (rating: string) => string;
}
export declare function useLatestRatings(_props: LatestRatingsProps): LatestRatingsReturn;
export {};
