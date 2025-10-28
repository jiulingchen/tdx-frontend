export interface ErrorCodeInfo {
    code: string | number;
    message: string;
    category: string;
    severity: 'fatal' | 'error' | 'warning' | 'info';
    userAction?: string;
    retryable: boolean;
}
