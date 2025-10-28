export interface CompanyIntroProps {
    businessInfo: {
        scope: string;
        main: string;
        intro: string;
        history: string;
    };
}
export declare function useCompanyIntro(props: CompanyIntroProps): {
    displayIntro: import("vue").ComputedRef<string>;
};
