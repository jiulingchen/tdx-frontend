/**
 * 风险提示数据解析器
 * 用于解析风险提示相关的文本内容
 */
export interface RiskWarningData {
    content?: string;
    categories?: Array<{
        name: string;
        type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other';
        level: 'high' | 'medium' | 'low';
        description: string;
        details?: string[];
    }>;
    indicators?: {
        headers?: string[];
        rows?: any[][];
    };
    summary?: Array<{
        label: string;
        value: string;
        type?: 'high' | 'medium' | 'low' | 'neutral';
    }>;
    reminders?: Array<{
        title: string;
        content: string;
        severity: 'high' | 'medium' | 'low';
        actions?: string[];
    }>;
    rawContent?: string;
}
/**
 * 解析风险提示数据
 * @param content 原始文本内容
 * @returns 解析后的风险提示数据
 */
export declare function parseRiskWarning(content: string): RiskWarningData | null;
