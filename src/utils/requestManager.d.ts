declare class RequestManager {
    private controllers;
    getController(key: string): AbortController;
    cancelRequest(key: string): void;
    cancelAllRequests(): void;
    removeController(key: string): void;
}
export declare const requestManager: RequestManager;
export {};
