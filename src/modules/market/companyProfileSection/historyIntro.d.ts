export interface HistoryIntroProps {
    businessInfo: {
        scope: string;
        main: string;
        intro: string;
        history: string;
    };
}
export declare function useHistoryIntro(props: HistoryIntroProps): {
    displayHistory: import("vue").ComputedRef<string>;
};
