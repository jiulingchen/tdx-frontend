export declare function useLatestTipsCollapse(props: {
    symbol?: string;
    market?: 'SH' | 'SZ';
}): {
    activeCollapseItems: import("vue").Ref<string[], string[]>;
    loading: import("vue").Ref<boolean, boolean>;
    tipsData: import("vue").Ref<any[], any[]>;
    fetchLatestTips: () => Promise<void>;
};
