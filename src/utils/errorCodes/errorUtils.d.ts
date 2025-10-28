import type { ErrorCodeInfo } from './types';
export declare function getErrorInfo(code: string | number): ErrorCodeInfo;
export declare function isErrorRetryable(code: string | number): boolean;
export declare function getUserFriendlyMessage(code: string | number, defaultMessage: string): string;
export declare const getErrorInfoByStatus: (status: number) => ErrorCodeInfo;
export declare const getErrorInfoByBusinessCode: (code: string) => ErrorCodeInfo;
export declare const getErrorCategory: (code: string | number) => string;
export declare const getErrorSeverity: (code: string | number) => string;
