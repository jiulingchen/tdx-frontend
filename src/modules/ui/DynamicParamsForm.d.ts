interface FieldSchema {
    name: string;
    type?: string;
    required?: boolean;
    description?: string;
    default?: any;
    enum?: any[];
}
export declare function useDynamicParamsForm(props: {
    params?: Record<string, FieldSchema>;
    modelValue?: Record<string, any>;
}, emit: (event: 'update:modelValue' | 'submit' | 'change', ...args: any[]) => void): {
    fields: import("vue").ComputedRef<[string, FieldSchema][]>;
    formState: Record<string, any>;
    errors: Record<string, string>;
    clearErrors: () => void;
    validate: () => boolean;
    onSubmit: () => void;
};
export {};
