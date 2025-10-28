import type { GpuNode, Task } from '../gpuMonitorApiService';
export declare function useGpuMonitor(): {
    nodes: import("vue").Ref<{
        id: string;
        host: string;
        status: "online" | "offline";
        cpu: number;
        ram: number;
        gpus: {
            id: string;
            name: string;
            util: number;
            mem: number;
            temp: number;
        }[];
        queueLen: number;
    }[], GpuNode[] | {
        id: string;
        host: string;
        status: "online" | "offline";
        cpu: number;
        ram: number;
        gpus: {
            id: string;
            name: string;
            util: number;
            mem: number;
            temp: number;
        }[];
        queueLen: number;
    }[]>;
    tasks: import("vue").Ref<{
        id: string;
        type: string;
        status: "pending" | "running" | "completed" | "failed";
        priority: number;
        duration: number;
    }[], Task[] | {
        id: string;
        type: string;
        status: "pending" | "running" | "completed" | "failed";
        priority: number;
        duration: number;
    }[]>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    refreshing: import("vue").Ref<boolean, boolean>;
    overviewChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    gpuTrendChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    queueChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    fetchGpuData: () => Promise<void>;
    renderCharts: () => void;
    refresh: () => Promise<void>;
    resize: () => void;
};
