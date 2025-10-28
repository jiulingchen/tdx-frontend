import type { StrategyInfo } from '../strategy';
export declare function useStrategyList(): {
    loading: import("vue").Ref<boolean, boolean>;
    items: import("vue").Ref<{
        name: string;
        description?: string | undefined;
        version?: string | undefined;
        author?: string | undefined;
        tags?: string[] | undefined;
        params?: Record<string, import("../strategy").StrategyParamSchemaField> | undefined;
        examples?: {
            title?: string | undefined;
            params: Record<string, any>;
        }[] | undefined;
        is_builtin?: boolean | undefined;
    }[], StrategyInfo[] | {
        name: string;
        description?: string | undefined;
        version?: string | undefined;
        author?: string | undefined;
        tags?: string[] | undefined;
        params?: Record<string, import("../strategy").StrategyParamSchemaField> | undefined;
        examples?: {
            title?: string | undefined;
            params: Record<string, any>;
        }[] | undefined;
        is_builtin?: boolean | undefined;
    }[]>;
    keyword: import("vue").Ref<string, string>;
    onlyBuiltin: import("vue").Ref<boolean, boolean>;
    onlyPlugin: import("vue").Ref<boolean, boolean>;
    loadError: import("vue").Ref<string | null, string | null>;
    ITEM_SIZE: number;
    LIST_HEIGHT: number;
    load: () => Promise<void>;
    refreshModels: () => Promise<void>;
    filtered: import("vue").ComputedRef<{
        name: string;
        description?: string | undefined;
        version?: string | undefined;
        author?: string | undefined;
        tags?: string[] | undefined;
        params?: Record<string, import("../strategy").StrategyParamSchemaField> | undefined;
        examples?: {
            title?: string | undefined;
            params: Record<string, any>;
        }[] | undefined;
        is_builtin?: boolean | undefined;
    }[]>;
};
