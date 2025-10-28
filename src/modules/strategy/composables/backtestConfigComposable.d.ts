export declare function useBacktestConfig(): {
    startDate: import("vue").Ref<string, string>;
    endDate: import("vue").Ref<string, string>;
    symbolsInput: import("vue").Ref<string, string>;
    paramKey: import("vue").Ref<string, string>;
    paramValue: import("vue").Ref<string, string>;
    paramSet: import("vue").Ref<Record<string, string | number | boolean>, Record<string, string | number | boolean>>;
    running: import("vue").Ref<boolean, boolean>;
    addParam: () => void;
    removeParam: (key: string) => void;
    onSubmit: () => Promise<void>;
};
