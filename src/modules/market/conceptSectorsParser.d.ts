/**
 * 概念板块数据解析器
 * 用于解析概念板块相关的文本内容
 */
export interface ConceptSectorsData {
    headers?: string[];
    rows?: any[][];
    summary?: Array<{
        label: string;
        value: string;
    }>;
    hotConcepts?: string[];
    trends?: Array<{
        concept: string;
        change: string;
        details: string[];
    }>;
    rawContent?: string;
}
/**
 * 解析概念板块数据
 * @param content 原始文本内容
 * @returns 解析后的概念板块数据
 */
export declare function parseConceptSectors(content: string): ConceptSectorsData | null;
declare const _default: {
    parseConceptSectors: typeof parseConceptSectors;
};
export default _default;
