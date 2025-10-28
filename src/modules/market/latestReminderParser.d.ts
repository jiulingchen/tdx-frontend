/**
 * 最新提醒数据解析器
 * 解析API返回的"最新提醒"数据，转换为ComplexTable组件需要的格式
 */
export interface LatestReminderData {
    indicatorsTable?: {
        title?: string;
        headers: string[];
        rows: any[];
    };
    metricsSummary?: string[];
    latestEvents?: {
        announcements?: string[];
        reports?: string[];
        dividends?: string[];
        specials?: string[];
    };
    additionalTables?: Array<{
        title: string;
        type: string;
        headers: string[];
        rows: any[];
    }>;
}
/**
 * 解析最新提醒数据
 * @param rawData API返回的原始数据
 * @returns 解析后的LatestReminderData格式
 */
export declare function parseLatestReminder(rawData: any): LatestReminderData | null;
/**
 * 从原始内容中提取最新提醒数据
 * 如果API返回的是原始文本内容，需要解析提取结构化数据
 * @param content 原始文本内容
 * @returns 解析后的LatestReminderData格式
 */
export declare function extractLatestReminderFromContent(content: string): LatestReminderData | null;
/**
 * 智能解析API返回的数据
 * 根据不同的数据格式自动选择解析策略
 * @param apiResponse API返回的完整响应
 * @returns 解析后的LatestReminderData格式
 */
export declare function smartParseLatestReminder(apiResponse: any): LatestReminderData | null;
