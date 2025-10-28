export declare function useDocsCenter(): {
    active: import("vue").Ref<string, string>;
    swaggerUrl: string;
    openapiUrl: string;
    guideSections: import("vue").Ref<{
        title: string;
        icon: string;
        content: string[];
    }[], {
        title: string;
        icon: string;
        content: string[];
    }[] | {
        title: string;
        icon: string;
        content: string[];
    }[]>;
    pluginSections: import("vue").Ref<{
        title: string;
        icon: string;
        steps: string[];
        example: string;
    }[], {
        title: string;
        icon: string;
        steps: string[];
        example: string;
    }[] | {
        title: string;
        icon: string;
        steps: string[];
        example: string;
    }[]>;
    apiExamples: import("vue").Ref<({
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            symbol: string;
            period: string;
            start_date: string;
            model_name?: undefined;
            params?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            model_name: string;
            params: {
                lookback: number;
            };
            symbol?: undefined;
            period?: undefined;
            start_date?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            factor_name: string;
            symbol: string;
            start_date: string;
            period?: undefined;
            model_name?: undefined;
            params?: undefined;
        };
    })[], ({
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            symbol: string;
            period: string;
            start_date: string;
            model_name?: undefined;
            params?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            model_name: string;
            params: {
                lookback: number;
            };
            symbol?: undefined;
            period?: undefined;
            start_date?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            factor_name: string;
            symbol: string;
            start_date: string;
            period?: undefined;
            model_name?: undefined;
            params?: undefined;
        };
    })[] | ({
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            symbol: string;
            period: string;
            start_date: string;
            model_name?: undefined;
            params?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            model_name: string;
            params: {
                lookback: number;
            };
            symbol?: undefined;
            period?: undefined;
            start_date?: undefined;
            factor_name?: undefined;
        };
    } | {
        name: string;
        method: string;
        endpoint: string;
        description: string;
        params: {
            factor_name: string;
            symbol: string;
            start_date: string;
            period?: undefined;
            model_name?: undefined;
            params?: undefined;
        };
    })[]>;
    swaggerStatus: import("vue").Ref<string, string>;
    openapiData: import("vue").Ref<null, null>;
    checkSwaggerStatus: () => Promise<void>;
    copyExample: (example: any) => void;
    openSwaggerInNewWindow: () => void;
    copyCodeToClipboard: (code: string) => void;
};
