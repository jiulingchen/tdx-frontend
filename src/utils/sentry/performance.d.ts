import * as Sentry from '@sentry/vue';
export declare const addBreadcrumb: (category: string, message: string, data?: Record<string, any>, level?: Sentry.SeverityLevel) => void;
export declare const setTag: (key: string, value: string) => void;
export declare const setContext: (name: string, context: Record<string, any>) => void;
export declare const initPerformanceMonitoring: () => void;
export declare const initWebVitalsTracking: () => void;
