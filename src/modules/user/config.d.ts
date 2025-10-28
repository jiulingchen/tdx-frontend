export interface ApiConfig {
    baseUrl: string;
    timeout: number;
    retries: number;
}
export interface Environment {
    name: string;
    apiUrl: string;
    description: string;
}
export declare const useConfigStore: import("pinia").StoreDefinition<"config", Pick<{
    apiConfig: import("vue").Ref<{
        baseUrl: string;
        timeout: number;
        retries: number;
    }, ApiConfig | {
        baseUrl: string;
        timeout: number;
        retries: number;
    }>;
    environments: import("vue").Ref<{
        name: string;
        apiUrl: string;
        description: string;
    }[], Environment[] | {
        name: string;
        apiUrl: string;
        description: string;
    }[]>;
    currentEnvironment: import("vue").Ref<string, string>;
    apiKey: import("vue").Ref<string, string>;
    authToken: import("vue").Ref<string, string>;
    currentApiUrl: import("vue").ComputedRef<string>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    setEnvironment: (envName: string) => void;
    setApiKey: (key: string) => void;
    setAuthToken: (token: string) => void;
    clearAuth: () => void;
    updateApiConfig: (config: Partial<ApiConfig>) => void;
    loadFromStorage: () => void;
}, "apiConfig" | "environments" | "currentEnvironment" | "apiKey" | "authToken">, Pick<{
    apiConfig: import("vue").Ref<{
        baseUrl: string;
        timeout: number;
        retries: number;
    }, ApiConfig | {
        baseUrl: string;
        timeout: number;
        retries: number;
    }>;
    environments: import("vue").Ref<{
        name: string;
        apiUrl: string;
        description: string;
    }[], Environment[] | {
        name: string;
        apiUrl: string;
        description: string;
    }[]>;
    currentEnvironment: import("vue").Ref<string, string>;
    apiKey: import("vue").Ref<string, string>;
    authToken: import("vue").Ref<string, string>;
    currentApiUrl: import("vue").ComputedRef<string>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    setEnvironment: (envName: string) => void;
    setApiKey: (key: string) => void;
    setAuthToken: (token: string) => void;
    clearAuth: () => void;
    updateApiConfig: (config: Partial<ApiConfig>) => void;
    loadFromStorage: () => void;
}, "currentApiUrl" | "isAuthenticated">, Pick<{
    apiConfig: import("vue").Ref<{
        baseUrl: string;
        timeout: number;
        retries: number;
    }, ApiConfig | {
        baseUrl: string;
        timeout: number;
        retries: number;
    }>;
    environments: import("vue").Ref<{
        name: string;
        apiUrl: string;
        description: string;
    }[], Environment[] | {
        name: string;
        apiUrl: string;
        description: string;
    }[]>;
    currentEnvironment: import("vue").Ref<string, string>;
    apiKey: import("vue").Ref<string, string>;
    authToken: import("vue").Ref<string, string>;
    currentApiUrl: import("vue").ComputedRef<string>;
    isAuthenticated: import("vue").ComputedRef<boolean>;
    setEnvironment: (envName: string) => void;
    setApiKey: (key: string) => void;
    setAuthToken: (token: string) => void;
    clearAuth: () => void;
    updateApiConfig: (config: Partial<ApiConfig>) => void;
    loadFromStorage: () => void;
}, "setEnvironment" | "setApiKey" | "setAuthToken" | "clearAuth" | "updateApiConfig" | "loadFromStorage">>;
