import * as Sentry from '@sentry/vue';
import type { ErrorContext } from './types';
export declare const captureError: (error: Error, context?: ErrorContext) => void;
export declare const captureMessage: (message: string, level?: Sentry.SeverityLevel, context?: Record<string, any>) => void;
export declare const setUserContext: (userId: string, username?: string, email?: string) => void;
export declare const clearUserContext: () => void;
