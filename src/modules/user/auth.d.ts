export interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    expiresAt: number | null;
    refreshing: boolean;
}
export declare const useAuthStore: import("pinia").StoreDefinition<"auth", AuthState, {
    isAuthenticated: (s: {
        accessToken: string | null;
        refreshToken: string | null;
        expiresAt: number | null;
        refreshing: boolean;
    } & import("pinia").PiniaCustomStateProperties<AuthState>) => boolean;
    willExpireSoon: (s: {
        accessToken: string | null;
        refreshToken: string | null;
        expiresAt: number | null;
        refreshing: boolean;
    } & import("pinia").PiniaCustomStateProperties<AuthState>) => boolean;
}, {
    loadFromStorage(): void;
    saveToStorage(): void;
    setTokens(accessToken: string, refreshToken?: string | null, expiresInSec?: number): void;
    clear(): void;
    refresh(): Promise<boolean>;
}>;
