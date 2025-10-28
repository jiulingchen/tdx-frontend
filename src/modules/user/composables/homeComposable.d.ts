interface HomeStats {
    strategies: number;
    activeStrategies: number;
    totalReturns: number;
    systemStatus: string;
}
export declare function useHome(): {
    t: import("vue-i18n").ComposerTranslation<{
        [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
    }, string, import("@intlify/core-base").RemoveIndexSignature<{
        [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
    }>, never, never, never>;
    stats: import("vue").Ref<{
        strategies: number;
        activeStrategies: number;
        totalReturns: number;
        systemStatus: string;
    }, HomeStats | {
        strategies: number;
        activeStrategies: number;
        totalReturns: number;
        systemStatus: string;
    }>;
};
export {};
