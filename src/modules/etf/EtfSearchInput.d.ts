export interface Props {
    modelValue?: string;
    market?: 'SH' | 'SZ';
    placeholder?: string;
}
export interface Emits {
    (e: 'update:modelValue', value: string): void;
    (e: 'select', item: any): void;
    (e: 'change', value: string): void;
    (e: 'clear'): void;
}
export declare const useEtfSearchInput: (props: Props, emit: (e: any, ...args: any[]) => void) => {
    localQuerySymbol: import("vue").Ref<string, string>;
    onEtfSelect: (item: any) => void;
};
