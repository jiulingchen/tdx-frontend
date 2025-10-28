export interface BusinessInfoProps {
    businessInfo: {
        scope: string;
        main: string;
        intro: string;
        history: string;
    };
}
export declare function useBusinessInfo(props: BusinessInfoProps): {
    hasAnyData: import("vue").ComputedRef<string>;
};
