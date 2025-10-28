export interface CbSearchInputProps {
    modelValue?: string;
    market?: 'SH' | 'SZ';
    placeholder?: string;
}
export declare function useCbSearchInput(props: CbSearchInputProps, emit: any): {
    localQuerySymbol: import("vue").Ref<string, string>;
    onCbSelect: (item: any) => void;
    onInputChange: (value: string) => void;
    onClear: () => void;
};
