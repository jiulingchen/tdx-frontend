import type { GenericItem } from '@/components/Common/GenericList/types';
import type { ConvertibleBondListItem } from '@/modules/cb/types/cbTypes';
interface ColumnConfig {
    key: string;
    label: string;
    width?: string | number;
    minWidth?: string | number;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    className?: string | ((value: any, row: any) => string);
    formatter?: (value: any, row: any) => string;
}
export declare const cbListColumns: ColumnConfig[];
export declare const convertCbItemToGeneric: (item: ConvertibleBondListItem) => GenericItem;
export {};
