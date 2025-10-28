import * as Sentry from '@sentry/vue';
import type { App } from 'vue';
export interface SentryConfig {
    dsn: string;
    environment: string;
    release: string;
    debug: boolean;
    tracesSampleRate: number;
    integrations: any[];
    beforeSend?: (event: any, hint: any) => any;
    beforeBreadcrumb?: (breadcrumb: any) => any;
    enablePerformanceMonitoring?: boolean;
    enableWebVitals?: boolean;
}
export declare const initSentry: (app: App, config?: Partial<SentryConfig>) => void;
export declare const captureError: (error: Error, context?: Record<string, any>) => void;
export declare const captureMessage: (message: string, level?: Sentry.SeverityLevel, context?: Record<string, any>) => void;
export declare const setUserContext: (userId: string, username?: string, email?: string) => void;
export declare const clearUserContext: () => void;
export declare const addBreadcrumb: (category: string, message: string, data?: Record<string, any>, level?: Sentry.SeverityLevel) => void;
export declare const setTag: (key: string, value: string) => void;
export declare const setContext: (name: string, context: Record<string, any>) => void;
export { Sentry };
export * from './sentry/index';
