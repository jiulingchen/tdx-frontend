export type Props = {
    modelValue: string;
    market: 'SH' | 'SZ';
    placeholder?: string;
    limit?: number;
};
export interface CbItem {
    symbol: string;
    name: string;
    market: 'SH' | 'SZ';
}
export declare const defaultProps: {
    modelValue: string;
    market: "SH" | "SZ";
    placeholder: string;
    limit: undefined;
};
export type Emits = {
    (e: 'update:modelValue', value: string): void;
    (e: 'select', item: CbItem | null): void;
};
export declare const useCbSelect: (props: Props, emit: (e: any, ...args: any[]) => void) => {
    internalValue: import("vue").Ref<string, string>;
    options: import("vue").Ref<{
        symbol: string;
        name: string;
        market: "SH" | "SZ";
    }[], CbItem[] | {
        symbol: string;
        name: string;
        market: "SH" | "SZ";
    }[]>;
    loading: import("vue").Ref<boolean, boolean>;
    onRemoteSearch: (query: string) => void;
    onChange: (val: string) => void;
    formatLabel: (item: CbItem) => string;
    clearSearch: () => void;
};
