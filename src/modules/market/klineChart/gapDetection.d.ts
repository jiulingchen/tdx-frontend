/**
 * K线图缺口检测算法
 */
export interface GapData {
    startIndex: number;
    endIndex: number;
    low: number;
    high: number;
    type: 'up' | 'down';
    size: number;
    strength: 'weak' | 'medium' | 'strong';
}
export declare const isMinuteLevel: (category: string) => boolean;
export declare const isDayLevelOrAbove: (category: string) => boolean;
export declare const detectGaps: (bars: any[], category: string) => GapData[];
