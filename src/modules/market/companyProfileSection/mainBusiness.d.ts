export interface MainBusinessProps {
    businessInfo: {
        scope: string;
        main: string;
        intro: string;
        history: string;
    };
}
export declare function useMainBusiness(props: MainBusinessProps): {
    displayMain: import("vue").ComputedRef<string>;
};
