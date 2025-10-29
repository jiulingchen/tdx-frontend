export interface UseFetchOptions<TReq = any> {
    immediate?: boolean;
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    headers?: Record<string, string>;
    body?: TReq | null;
    query?: Record<string, string | number | boolean | undefined>;
    baseURL?: string;
}
export declare function useFetch<TRes = any, TReq = any>(url: string, options?: UseFetchOptions<TReq>): {
    loading: import("vue").Ref<boolean, boolean>;
    data: import("vue").Ref<any, any> extends TRes | null ? import("vue").ShallowRef<null, null> | (TRes extends TRes & import("vue").Ref<any, any> ? import("@vue/shared").IfAny<TRes, import("vue").ShallowRef<TRes, TRes>, TRes> : import("vue").ShallowRef<TRes, TRes>) : import("vue").ShallowRef<TRes | null, TRes | null>;
    error: import("vue").ShallowRef<any, any>;
    execute: (override?: Partial<UseFetchOptions<TReq>>) => Promise<any>;
    abort: () => void | undefined;
};
