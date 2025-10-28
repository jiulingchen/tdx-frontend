export interface BusinessScopeProps {
    businessInfo: {
        scope: string;
        main: string;
        intro: string;
        history: string;
    };
}
export declare function useBusinessScope(props: BusinessScopeProps): {
    displayScope: import("vue").ComputedRef<string>;
};
