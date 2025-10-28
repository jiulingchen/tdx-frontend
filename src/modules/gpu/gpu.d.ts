export interface GpuState {
    status: any;
    devices: any[];
    modes: string[];
    loading: boolean;
    error: string | null;
}
export declare const useGpuStore: import("pinia").StoreDefinition<"gpu", GpuState, {}, {
    refresh(): Promise<void>;
    switchMode(mode: string): Promise<void>;
}>;
