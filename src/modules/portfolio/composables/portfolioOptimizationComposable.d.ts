interface Weight {
    symbol: string;
    w: number;
}
export declare function usePortfolioOptimization(): {
    riskParity: import("vue").Ref<{
        symbol: string;
        w: number;
    }[], Weight[] | {
        symbol: string;
        w: number;
    }[]>;
    frontier: import("vue").Ref<{
        risk: number;
        ret: number;
    }[], {
        risk: number;
        ret: number;
    }[] | {
        risk: number;
        ret: number;
    }[]>;
    weightsChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    frontierChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    gen: () => void;
};
export {};
