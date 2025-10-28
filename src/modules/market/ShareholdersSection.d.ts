/**
 * 股东研究组件
 */
declare const _default: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    symbol: {
        type: StringConstructor;
        required: true;
    };
    market: {
        type: StringConstructor;
        required: true;
        validator: (value: string) => boolean;
    };
    limit: {
        type: NumberConstructor;
        default: number;
    };
}>, {
    symbol: string;
    market: string;
    limit: number;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    symbol: {
        type: StringConstructor;
        required: true;
    };
    market: {
        type: StringConstructor;
        required: true;
        validator: (value: string) => boolean;
    };
    limit: {
        type: NumberConstructor;
        default: number;
    };
}>> & Readonly<{}>, {
    limit: number;
}, {}, {
    ShareholdersSection: import("vue").DefineComponent<{}, {}, any>;
}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export default _default;
