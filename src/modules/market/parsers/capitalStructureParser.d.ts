/**
 * 股本结构数据解析器
 * 负责解析【1.股本结构】部分的数据
 */
export interface CapitalStructureData {
    dates: string[];
    data: Array<{
        [key: string]: string;
    }>;
}
/**
 * 解析股本结构部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股本结构数据
 */
export declare const parseStructureSection: (content: string) => CapitalStructureData | null;
