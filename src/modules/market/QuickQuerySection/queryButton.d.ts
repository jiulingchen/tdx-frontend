export interface QueryButtonProps {
    loading?: boolean;
    disabled?: boolean;
    text?: string;
}
export declare function useQueryButton(props: QueryButtonProps, emit: any): {
    handleClick: () => void;
};
