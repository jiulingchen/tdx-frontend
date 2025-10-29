export interface PollerOptions {
    intervalMs?: number;
    jitterMs?: number;
    runOnStart?: boolean;
    visibilityPause?: boolean;
    maxRetries?: number;
    retryDelay?: number;
}
export declare class Poller {
    private timer;
    private readonly fn;
    private readonly options;
    private onVisibilityChange?;
    private retryCount;
    constructor(fn: () => Promise<void> | void, options?: PollerOptions);
    private nextDelay;
    start(): void;
    stop(): void;
    dispose(): void;
}
