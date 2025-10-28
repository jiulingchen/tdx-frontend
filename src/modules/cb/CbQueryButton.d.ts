export interface Props {
    loading?: boolean;
    disabled?: boolean;
    text?: string;
}
export interface Emits {
    (e: 'click'): void;
}
export declare const defaultProps: {
    loading: boolean;
    disabled: boolean;
    text: string;
};
export declare const useQueryButton: (props: Props, emit: (e: any) => void) => {
    handleClick: () => void;
};
