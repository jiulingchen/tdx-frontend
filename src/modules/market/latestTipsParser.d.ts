/**
 * 最新提示数据解析器
 * 解析API返回的"最新提示"数据，分别提取最新提醒、机构持股变化、概念板块、风险提示等信息
 */
import type { InstitutionalHoldingsData } from './institutionalHoldingsParser';
import type { ConceptSectorsData } from './conceptSectorsParser';
import type { RiskWarningData } from './riskWarningParser';
interface LatestReminderData {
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
export interface LatestTipsData {
    latestReminder?: {
        data: LatestReminderData | null;
        importance: string;
        date: string;
        source: string;
        originalContent: string;
    };
    institutionalHoldings?: {
        data: InstitutionalHoldingsData | null;
        importance: string;
        date: string;
        source: string;
        originalContent: string;
    };
    conceptSectors?: {
        data: ConceptSectorsData | null;
        importance: string;
        date: string;
        source: string;
        originalContent: string;
    };
    riskWarning?: {
        data: RiskWarningData | null;
        importance: string;
        date: string;
        source: string;
        originalContent: string;
    };
    originalContent?: string;
}
/**
 * 智能解析最新提示数据
 * @param apiResponse API返回的原始数据
 * @returns 解析后的最新提示数据
 */
export declare function parseLatestTips(apiResponse: any): LatestTipsData | null;
export {};
