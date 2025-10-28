export declare const useAppLayout: () => {
    activePath: import("vue").ComputedRef<string>;
    themeStore: import("pinia").Store<"theme", Pick<{
        currentTheme: import("vue").Ref<import("@/stores").Theme, import("@/stores").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("@/stores").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("@/stores").Theme[], import("@/stores").Theme[]>;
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
        setTheme: (theme: import("@/stores").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("@/stores").ThemeConfig>) => void;
        loadFromStorage: () => void;
    }, "currentTheme" | "customColors" | "themes">, Pick<{
        currentTheme: import("vue").Ref<import("@/stores").Theme, import("@/stores").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("@/stores").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("@/stores").Theme[], import("@/stores").Theme[]>;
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
        setTheme: (theme: import("@/stores").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("@/stores").ThemeConfig>) => void;
        loadFromStorage: () => void;
    }, "effectiveTheme" | "isDark" | "themeVariables">, Pick<{
        currentTheme: import("vue").Ref<import("@/stores").Theme, import("@/stores").Theme>;
        customColors: import("vue").Ref<{
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }, import("@/stores").ThemeConfig | {
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            text: string;
            border: string;
        }>;
        themes: import("vue").Ref<import("@/stores").Theme[], import("@/stores").Theme[]>;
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
        setTheme: (theme: import("@/stores").Theme) => void;
        toggleTheme: () => void;
        applyTheme: () => void;
        updateCustomColors: (colors: Partial<import("@/stores").ThemeConfig>) => void;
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
    toggleTheme: (val: boolean) => void;
    changeLanguage: (locale: string) => void;
};
