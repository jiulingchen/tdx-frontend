export interface InstitutionalHoldingsData {
    headers?: string[];
    rows?: any[][];
    summary?: Array<{
        label: string;
        value: string;
        type?: 'positive' | 'negative' | 'neutral';
    }>;
    trends?: Array<{
        period: string;
        change: string;
        details: string[];
    }>;
    rawContent?: string;
}
/**
 * 解析机构持股数据
 * @param content 原始文本内容
 * @returns 解析后的结构化数据
 */
export declare function parseInstitutionalHoldings(content: string): InstitutionalHoldingsData;
