/**
 * 概念板块表格数据解析器
 * 专门用于解析概念板块的表格格式数据
 */
export interface ConceptTableItem {
    name: string;
    code?: string;
    description: string;
    importance?: 'high' | 'medium' | 'low';
    category?: string;
}
export interface ConceptTableData {
    items: ConceptTableItem[];
    total: number;
    categories: string[];
}
/**
 * 解析概念板块表格数据
 * @param content 原始文本内容
 * @returns 解析后的概念板块表格数据
 */
export declare function parseConceptTable(content: string): ConceptTableData | null;
/**
 * 生成示例数据
 * @returns 示例概念表格数据
 */
export declare function generateExampleData(): ConceptTableData;
declare const _default: {
    parseConceptTable: typeof parseConceptTable;
    generateExampleData: typeof generateExampleData;
};
export default _default;
