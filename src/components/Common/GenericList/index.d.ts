import GenericList from './GenericList.vue';
import { useGenericList } from './useGenericList';
import type { GenericItem, ColumnConfig, GenericListProps, GenericListEmits } from './types';
export type { GenericItem, ColumnConfig, GenericListProps, GenericListEmits };
export { GenericList, useGenericList };
declare const _default: {
    GenericList: import("vue").DefineComponent<{}, {}, any>;
    useGenericList: typeof useGenericList;
};
export default _default;
