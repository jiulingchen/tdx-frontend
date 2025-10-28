/**
 * 优化的财务数据解析器
 * 提供缓存、性能监控和并行处理能力
 */
import type { FinancialIndicators, ReportSummary, SubjectChange, RingAnalysisData } from './financialDataParser';
/**
 * 优化的财务指标解析器
 */
export declare const parseFinancialIndicatorsOptimized: (content: string) => FinancialIndicators;
/**
 * 优化的报表摘要解析器
 */
export declare const parseReportSummaryOptimized: (content: string) => ReportSummary;
/**
 * 优化的科目变化解析器
 */
export declare const parseSubjectChangesOptimized: (content: string) => SubjectChange[];
/**
 * 优化的环比分析解析器
 */
export declare const parseRingAnalysisOptimized: (content: string) => RingAnalysisData;
/**
 * 清理所有缓存
 */
export declare function clearFinancialParseCache(): void;
