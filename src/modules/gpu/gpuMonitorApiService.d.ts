interface ApiResponse<T = any> {
    items?: T[];
    data?: T;
    code?: number;
    message?: string;
    success?: boolean;
}
export interface GpuMonitorData {
    nodes: GpuNode[];
    tasks: Task[];
}
export interface GpuNode {
    id: string;
    host: string;
    status: 'online' | 'offline';
    cpu: number;
    ram: number;
    gpus: GpuDevice[];
    queueLen: number;
}
export interface GpuDevice {
    id: string;
    name: string;
    util: number;
    mem: number;
    temp: number;
}
export interface Task {
    id: string;
    type: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    priority: number;
    duration: number;
}
/**
 * GPU监控API服务
 */
export declare class GpuMonitorApiService {
    /**
     * 获取GPU监控数据
     */
    static getGpuMonitorData(): Promise<ApiResponse<GpuMonitorData>>;
    /**
     * 获取GPU节点列表
     */
    static getGpuNodes(): Promise<ApiResponse<GpuNode[]>>;
    /**
     * 获取任务列表
     */
    static getTasks(): Promise<ApiResponse<Task[]>>;
    /**
     * 获取特定节点的GPU设备信息
     */
    static getNodeGpus(nodeId: string): Promise<ApiResponse<GpuDevice[]>>;
}
export default GpuMonitorApiService;
