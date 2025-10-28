export declare const gpuApi: {
    status(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    devices(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    modes(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    switchMode(mode: string): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type GpuApi = typeof gpuApi;
