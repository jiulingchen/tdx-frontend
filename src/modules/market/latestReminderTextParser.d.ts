/**
 * 最新提醒文本内容解析器
 * 解析API返回的文本格式最新提醒数据，转换为结构化数据
 */
export interface ParsedTableData {
    title?: string;
    headers: string[];
    rows: any[][];
}
export interface ParsedReminderData {
    indicatorsTable?: ParsedTableData;
    earningsTable?: ParsedTableData;
    ratingsTable?: ParsedTableData;
    events?: {
        announcements?: string[];
        reports?: string[];
        dividends?: string[];
        specials?: string[];
    };
    metricsSummary?: string[];
}
/**
 * 解析最新提醒文本内容
 * @param textContent 原始文本内容
 * @returns 解析后的结构化数据
 */
export declare function parseLatestReminderText(textContent: string): ParsedReminderData | null;
