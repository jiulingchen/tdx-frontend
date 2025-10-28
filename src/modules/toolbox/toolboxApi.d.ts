export declare const toolboxApi: {
    getDocsRoot(): Promise<import("axios").AxiosResponse<any, any, {}>>;
    health(): Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export type ToolboxApi = typeof toolboxApi;
