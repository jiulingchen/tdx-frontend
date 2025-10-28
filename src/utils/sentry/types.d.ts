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
export interface ErrorContext {
    errorCode?: string | number;
    status?: number;
    url?: string;
    method?: string;
    category?: string;
    severity?: string;
    retryable?: boolean;
}
export interface MessageContext {
    errorCode?: string | number;
    category?: string;
    severity?: string;
    url?: string;
    method?: string;
}
export interface Breadcrumb {
    category: string;
    message: string;
    data?: Record<string, any>;
    level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
}
