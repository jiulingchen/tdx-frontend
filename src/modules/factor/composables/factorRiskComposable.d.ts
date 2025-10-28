export interface HeatCell {
    row: string;
    col: string;
    value: number;
}
export declare function useFactorRisk(): {
    factors: string[];
    assets: string[];
    heatmap: import("vue").Ref<{
        row: string;
        col: string;
        value: number;
    }[], HeatCell[] | {
        row: string;
        col: string;
        value: number;
    }[]>;
    icSeries: import("vue").Ref<{
        t: string;
        ic: number;
    }[], {
        t: string;
        ic: number;
    }[] | {
        t: string;
        ic: number;
    }[]>;
    corr: import("vue").Ref<number[][], number[][]>;
    varChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    gen: () => void;
    renderVaR: () => void;
    resize: () => void;
};
