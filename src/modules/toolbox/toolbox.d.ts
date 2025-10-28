export interface ToolboxState {
    health: any;
    loading: boolean;
    error: string | null;
}
export declare const useToolboxStore: import("pinia").StoreDefinition<"toolbox", ToolboxState, {}, {
    fetchHealth(): Promise<void>;
}>;
