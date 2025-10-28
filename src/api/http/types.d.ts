export interface ApiResponse<T = any> {
    code?: number;
    message?: string;
    details?: any;
    data?: T;
    success?: boolean;
}
export interface HttpError {
    status: number;
    message: string;
    code?: string | number;
    details?: any;
    raw?: any;
    retryable?: boolean;
    category?: string;
    severity?: string;
    userAction?: string;
}
export interface RetryConfig {
    retries: number;
    retryDelay: number;
    retryCondition: (error: HttpError) => boolean;
}
