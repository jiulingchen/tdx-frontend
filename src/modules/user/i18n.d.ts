type Locale = "zh-CN" | "en-US";
export declare const useI18nStore: import("pinia").StoreDefinition<"i18n", Pick<{
    currentLocale: import("vue").Ref<Locale, Locale>;
    availableLocales: import("vue").Ref<Locale[], Locale[]>;
    isLoading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    currentMessages: import("vue").ComputedRef<Locale>;
    fallbackMessages: import("vue").ComputedRef<Locale>;
    setLocale: (locale: Locale) => Promise<void>;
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
    currentLocale: import("vue").Ref<Locale, Locale>;
    availableLocales: import("vue").Ref<Locale[], Locale[]>;
    isLoading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    currentMessages: import("vue").ComputedRef<Locale>;
    fallbackMessages: import("vue").ComputedRef<Locale>;
    setLocale: (locale: Locale) => Promise<void>;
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
    currentLocale: import("vue").Ref<Locale, Locale>;
    availableLocales: import("vue").Ref<Locale[], Locale[]>;
    isLoading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    currentMessages: import("vue").ComputedRef<Locale>;
    fallbackMessages: import("vue").ComputedRef<Locale>;
    setLocale: (locale: Locale) => Promise<void>;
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
export {};
