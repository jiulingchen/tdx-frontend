export interface LatestRatingsProps {
    data: {
        title?: string;
        headers: string[];
        rows: any[];
    };
}
export declare function useLatestRatings(_props: LatestRatingsProps): {
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "" | "num-down" | "num-up";
    getRatingClass: (rating: string) => "" | "rating-buy" | "rating-add" | "rating-neutral" | "rating-sell";
};
