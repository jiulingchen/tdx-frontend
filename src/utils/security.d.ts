export declare function sanitizeHTML(input: string): string;
export declare function sanitizeFilename(name: string, fallback?: string): string;
export declare function redactSensitive(text: string | undefined): string;
export declare function readCsrfToken(): string | null;
