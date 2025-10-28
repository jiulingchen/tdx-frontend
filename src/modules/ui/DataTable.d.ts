export interface TableColumn {
    key: string;
    title: string;
    width?: number;
    visible?: boolean;
}
export declare function useDataTable(props: {
    rows: Record<string, any>[];
    columns: TableColumn[];
    rowKey?: string;
}): {
    t: import("vue-i18n").ComposerTranslation<{
        [x: string]: import("@intlify/core-base").LocaleMessage<import("vue-i18n").VueMessageType>;
    }, string, import("@intlify/core-base").RemoveIndexSignature<{
        [x: string]: import("vue-i18n").LocaleMessageValue<import("vue-i18n").VueMessageType>;
    }>, never, never, never>;
    keyword: import("vue").Ref<string, string>;
    pageSize: import("vue").Ref<number, number>;
    currentPage: import("vue").Ref<number, number>;
    internalColumns: import("vue").Reactive<{
        visible: boolean;
        key: string;
        title: string;
        width?: number;
    }[]>;
    visibleColumns: import("vue").ComputedRef<{
        visible: boolean;
        key: string;
        title: string;
        width?: number | undefined;
    }[]>;
    filteredData: import("vue").ComputedRef<Record<string, any>[]>;
    pagedData: import("vue").ComputedRef<Record<string, any>[]>;
    exportCsv: () => void;
};
