import type { App } from 'vue';
import type { SentryConfig } from './types';
export declare const initSentry: (app: App, config?: Partial<SentryConfig>) => void;
export declare const initPerformanceMonitoring: () => void;
export declare const initWebVitalsTracking: () => void;
export declare const isSentryInitialized: () => boolean;
