export declare function useLanguageSwitcher(): {
    t: import("vue-i18n").ComposerTranslation<{
        [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
    }, string, import("@intlify/core-base").RemoveIndexSignature<{
        [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
    }>, never, never, never>;
    currentLocale: import("vue").ComputedRef<"zh-CN" | "en-US">;
    availableLocales: import("vue").ComputedRef<{
        value: string;
        label: string;
    }[]>;
    currentLanguageLabel: import("vue").ComputedRef<string>;
    handleLanguageChange: (locale: "zh-CN" | "en-US") => void;
};
