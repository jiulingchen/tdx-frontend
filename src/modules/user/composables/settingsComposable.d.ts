export declare function useSettings(): {
    t: import("vue-i18n").ComposerTranslation<{
        [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
    }, string, import("@intlify/core-base").RemoveIndexSignature<{
        [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
    }>, never, never, never>;
    activeTab: import("vue").Ref<string, string>;
    apiForm: {
        baseUrl: string;
        timeout: number;
        retries: number;
        apiKey: string;
        token: string;
    };
    selectedEnvironment: import("vue").Ref<string, string>;
    selectedTheme: import("vue").Ref<import("../theme").Theme, import("../theme").Theme>;
    selectedLanguage: import("vue").Ref<"zh-CN" | "en-US", "zh-CN" | "en-US">;
    customColors: {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        border: string;
    };
    apiFormRules: {
        baseUrl: ({
            required: boolean;
            message: string;
            trigger: string;
            type?: undefined;
        } | {
            type: string;
            message: string;
            trigger: string;
            required?: undefined;
        })[];
        timeout: ({
            required: boolean;
            message: string;
            trigger: string;
            type?: undefined;
            min?: undefined;
            max?: undefined;
        } | {
            type: string;
            min: number;
            max: number;
            message: string;
            trigger: string;
            required?: undefined;
        })[];
        retries: ({
            required: boolean;
            message: string;
            trigger: string;
            type?: undefined;
            min?: undefined;
            max?: undefined;
        } | {
            type: string;
            min: number;
            max: number;
            message: string;
            trigger: string;
            required?: undefined;
        })[];
    };
    saveApiConfig: () => Promise<void>;
    changeEnvironment: (env: string) => void;
    changeTheme: (theme: string) => void;
    changeLanguage: (locale: string) => void;
    updateCustomColors: () => void;
    resetCustomColors: () => void;
    clearAuth: () => Promise<void>;
    testConnection: () => void;
    configStore: import("pinia").Store<"config", Pick<{
        apiConfig: import("vue").Ref<{
            baseUrl: string;
            timeout: number;
            retries: number;
        }, import("../config").ApiConfig | {
            baseUrl: string;
            timeout: number;
            retries: number;
        }>;
        environments: import("vue").Ref<{
            name: string;
            apiUrl: string;
            description: string;
        }[], import("../config").Environment[] | {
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
        updateApiConfig: (config: Partial<import("../config").ApiConfig>) => void;
        loadFromStorage: () => void;
    }, "apiConfig" | "environments" | "currentEnvironment" | "apiKey" | "authToken">, Pick<{
        apiConfig: import("vue").Ref<{
            baseUrl: string;
            timeout: number;
            retries: number;
        }, import("../config").ApiConfig | {
            baseUrl: string;
            timeout: number;
            retries: number;
        }>;
        environments: import("vue").Ref<{
            name: string;
            apiUrl: string;
            description: string;
        }[], import("../config").Environment[] | {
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
        updateApiConfig: (config: Partial<import("../config").ApiConfig>) => void;
        loadFromStorage: () => void;
    }, "currentApiUrl" | "isAuthenticated">, Pick<{
        apiConfig: import("vue").Ref<{
            baseUrl: string;
            timeout: number;
            retries: number;
        }, import("../config").ApiConfig | {
            baseUrl: string;
            timeout: number;
            retries: number;
        }>;
        environments: import("vue").Ref<{
            name: string;
            apiUrl: string;
            description: string;
        }[], import("../config").Environment[] | {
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
        updateApiConfig: (config: Partial<import("../config").ApiConfig>) => void;
        loadFromStorage: () => void;
    }, "setEnvironment" | "setApiKey" | "setAuthToken" | "clearAuth" | "updateApiConfig" | "loadFromStorage">>;
    themeStore: import("pinia").Store<"theme", Pick<{
        currentTheme: import("vue").Ref<import("../theme").Theme, import("../theme").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("../theme").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("../theme").Theme[], import("../theme").Theme[]>;
        effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
        isDark: import("vue").ComputedRef<boolean>;
        themeVariables: import("vue").ComputedRef<{
            '--el-bg-color': string;
            '--el-bg-color-page': string;
            '--el-text-color-primary': string;
            '--el-text-color-regular': string;
            '--el-border-color': string;
            '--el-border-color-light': string;
            '--el-fill-color': string;
            '--el-fill-color-light': string;
        }>;
        setTheme: (theme: import("../theme").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("../theme").ThemeConfig>) => void;
        loadFromStorage: () => void;
    }, "currentTheme" | "customColors" | "themes">, Pick<{
        currentTheme: import("vue").Ref<import("../theme").Theme, import("../theme").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("../theme").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("../theme").Theme[], import("../theme").Theme[]>;
        effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
        isDark: import("vue").ComputedRef<boolean>;
        themeVariables: import("vue").ComputedRef<{
            '--el-bg-color': string;
            '--el-bg-color-page': string;
            '--el-text-color-primary': string;
            '--el-text-color-regular': string;
            '--el-border-color': string;
            '--el-border-color-light': string;
            '--el-fill-color': string;
            '--el-fill-color-light': string;
        }>;
        setTheme: (theme: import("../theme").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("../theme").ThemeConfig>) => void;
        loadFromStorage: () => void;
    }, "effectiveTheme" | "isDark" | "themeVariables">, Pick<{
        currentTheme: import("vue").Ref<import("../theme").Theme, import("../theme").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("../theme").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("../theme").Theme[], import("../theme").Theme[]>;
        effectiveTheme: import("vue").ComputedRef<"light" | "dark">;
        isDark: import("vue").ComputedRef<boolean>;
        themeVariables: import("vue").ComputedRef<{
            '--el-bg-color': string;
            '--el-bg-color-page': string;
            '--el-text-color-primary': string;
            '--el-text-color-regular': string;
            '--el-border-color': string;
            '--el-border-color-light': string;
            '--el-fill-color': string;
            '--el-fill-color-light': string;
        }>;
        setTheme: (theme: import("../theme").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("../theme").ThemeConfig>) => void;
        loadFromStorage: () => void;
    }, "loadFromStorage" | "setTheme" | "toggleTheme" | "applyTheme" | "updateCustomColors">>;
    i18nStore: import("pinia").Store<"i18n", Pick<{
        currentLocale: import("vue").Ref<"zh-CN" | "en-US", "zh-CN" | "en-US">;
        availableLocales: import("vue").Ref<("zh-CN" | "en-US")[], ("zh-CN" | "en-US")[]>;
        isLoading: import("vue").Ref<boolean, boolean>;
        error: import("vue").Ref<string | null, string | null>;
        currentMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        fallbackMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        setLocale: (locale: "zh-CN" | "en-US") => Promise<void>;
        loadRouteMessagesForRoute: (routeName: string) => Promise<void>;
        preloadRoutes: (routeNames: string[]) => Promise<void>;
        getCurrentLocale: () => "zh-CN" | "en-US";
        getLoadedPacks: () => string[];
        clearLoadedPacks: () => void;
        initLocale: () => void;
        getTranslation: () => import("vue-i18n").ComposerTranslation<{
            [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
        }, string, import("@intlify/core-base").RemoveIndexSignature<{
            [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
        }>, never, never, never>;
    }, "currentLocale" | "availableLocales" | "isLoading" | "error">, Pick<{
        currentLocale: import("vue").Ref<"zh-CN" | "en-US", "zh-CN" | "en-US">;
        availableLocales: import("vue").Ref<("zh-CN" | "en-US")[], ("zh-CN" | "en-US")[]>;
        isLoading: import("vue").Ref<boolean, boolean>;
        error: import("vue").Ref<string | null, string | null>;
        currentMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        fallbackMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        setLocale: (locale: "zh-CN" | "en-US") => Promise<void>;
        loadRouteMessagesForRoute: (routeName: string) => Promise<void>;
        preloadRoutes: (routeNames: string[]) => Promise<void>;
        getCurrentLocale: () => "zh-CN" | "en-US";
        getLoadedPacks: () => string[];
        clearLoadedPacks: () => void;
        initLocale: () => void;
        getTranslation: () => import("vue-i18n").ComposerTranslation<{
            [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
        }, string, import("@intlify/core-base").RemoveIndexSignature<{
            [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
        }>, never, never, never>;
    }, "currentMessages" | "fallbackMessages">, Pick<{
        currentLocale: import("vue").Ref<"zh-CN" | "en-US", "zh-CN" | "en-US">;
        availableLocales: import("vue").Ref<("zh-CN" | "en-US")[], ("zh-CN" | "en-US")[]>;
        isLoading: import("vue").Ref<boolean, boolean>;
        error: import("vue").Ref<string | null, string | null>;
        currentMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        fallbackMessages: import("vue").ComputedRef<"zh-CN" | "en-US">;
        setLocale: (locale: "zh-CN" | "en-US") => Promise<void>;
        loadRouteMessagesForRoute: (routeName: string) => Promise<void>;
        preloadRoutes: (routeNames: string[]) => Promise<void>;
        getCurrentLocale: () => "zh-CN" | "en-US";
        getLoadedPacks: () => string[];
        clearLoadedPacks: () => void;
        initLocale: () => void;
        getTranslation: () => import("vue-i18n").ComposerTranslation<{
            [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
        }, string, import("@intlify/core-base").RemoveIndexSignature<{
            [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
        }>, never, never, never>;
    }, "setLocale" | "loadRouteMessagesForRoute" | "preloadRoutes" | "getCurrentLocale" | "getLoadedPacks" | "clearLoadedPacks" | "initLocale" | "getTranslation">>;
};
