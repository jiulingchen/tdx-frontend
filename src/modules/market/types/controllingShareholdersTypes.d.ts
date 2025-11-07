/**
 * 控股股东与实际控制人相关类型定义
 */
export interface ControllingShareholder {
    /** 股东名称 */
    name: string;
    /** 持股数量 */
    shares: string;
    /** 持股比例 */
    ratio: string;
    /** 股东性质 */
    type: string;
}
export interface ActualController {
    /** 控制人名称 */
    name: string;
    /** 控制方式 */
    controlMethod: string;
    /** 控制比例 */
    controlRatio: string;
    /** 控制性质 */
    type: string;
}
export interface ControlStructure {
    /** 层级 */
    level: string;
    /** 名称 */
    name: string;
    /** 比例 */
    ratio: string;
}
export interface ControllingShareholdersData {
    /** 控股股东信息 */
    controllingShareholder: ControllingShareholder;
    /** 实际控制人信息 */
    actualController: ActualController;
    /** 控制关系结构 */
    controlStructure?: ControlStructure[];
    /** 更新日期 */
    updateDate: string;
}
export interface ControllingShareholdersResponse {
    /** 原始内容 */
    content: string;
    /** 解析后的数据 */
    data?: ControllingShareholdersData;
}
export interface ControllingShareholdersProps {
    /** 股票代码 */
    symbol: string;
    /** 市场 */
    market: 'SH' | 'SZ';
    /** 数据限制 */
    limit?: number;
}
export interface ControllingShareholdersSectionData {
    /** 加载状态 */
    loading: boolean;
    /** 错误信息 */
    error: string | null;
    /** 控股股东数据 */
    data: ControllingShareholdersData | null;
    /** 刷新数据 */
    refresh: () => Promise<void>;
    /** 是否有数据 */
    hasData?: boolean;
    /** 是否为空 */
    isEmpty?: boolean;
    /** 获取数据方法 */
    fetchData?: () => Promise<void>;
}
