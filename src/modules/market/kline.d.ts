export interface IndConfig {
    name: string;
    shortName: string;
    category: 'trend' | 'oscillator' | 'volume' | 'other';
    params: number[];
    enabled: boolean;
    color?: string;
}
export declare const defaultInd: IndConfig[];
