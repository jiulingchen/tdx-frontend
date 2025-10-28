export interface RefreshButtonProps {
    text?: string;
}
export declare function useRefreshButton(props: RefreshButtonProps, emit: any): {
    onClick: () => void;
    text: string | undefined;
};
