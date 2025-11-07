/**
 * WebSocket服务接口抽象
 * 定义所有WebSocket服务必须实现的接口，实现解耦
 */
export declare enum WebSocketStatus {
    CONNECTING = "CONNECTING",
    CONNECTED = "CONNECTED",
    DISCONNECTED = "DISCONNECTED",
    ERROR = "ERROR"
}
/**
 * WebSocket服务接口
 * 所有WebSocket服务实现必须遵循此接口
 */
export interface IWebSocketService {
    /**
     * 连接服务
     */
    connect(...args: any[]): void;
    /**
     * 断开连接
     */
    disconnect(): void;
    /**
     * 获取连接状态
     */
    getStatus(): WebSocketStatus;
    /**
     * 检查是否已连接
     */
    isConnected(): boolean;
}
