/**
 * K线图数据格式化工具函数
 */
export declare const formatDateLabel: (val: string | number, isMinuteCategory: boolean, period?: string) => string;
export declare const formatTooltipTime: (val: string | number, period?: string) => string;
export declare const formatTooltipContent: (params: any[], period?: string, bars?: any[]) => string;
