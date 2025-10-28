/**
 * 限售流通数据解析器
 * 负责解析【3.限售流通】部分的数据
 */
export interface RestrictedCirculationData {
    data: Array<{
        shareholder: string;
        releaseDate: string;
        newlyAvailable: string;
        restrictionType: string;
        restrictionReason: string;
    }>;
}
/**
 * 解析限售流通部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的限售流通数据
 */
export declare const parseRestrictedSection: (content: string) => RestrictedCirculationData;
