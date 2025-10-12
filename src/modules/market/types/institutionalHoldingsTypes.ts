/**
 * 机构持股明细相关类型定义
 */

// 机构持股信息
export interface InstitutionalHolding {
  /** 股东名称 */
  name: string;
  /** 持股数量(股) */
  shares: string;
  /** 占流通股比(%) */
  circulatingRatio: string;
  /** 股东性质 */
  type: string;
  /** 增减情况(股) */
  change: string;
}

// 机构持股明细数据
export interface InstitutionalHoldingsData {
  /** 截止日期 */
  endDate: string;
  /** 机构持股列表 */
  holdings: InstitutionalHolding[];
  /** 总持股数 */
  totalShares?: string;
  /** 总流通股比 */
  totalCirculatingRatio?: string;
}

// 机构持股明细完整数据（包含多个时期）
export interface CompleteInstitutionalHoldingsData {
  /** 各时期数据 */
  periods: InstitutionalHoldingsData[];
  /** 最新数据 */
  latest?: InstitutionalHoldingsData;
}

// API响应数据
export interface InstitutionalHoldingsResponse {
  /** 原始内容 */
  content: string;
  /** 解析后的数据 */
  data?: CompleteInstitutionalHoldingsData;
}

// 组件Props
export interface InstitutionalHoldingsSectionProps {
  /** 股票代码 */
  symbol: string;
  /** 市场 */
  market: 'SH' | 'SZ';
  /** 数据限制 */
  limit?: number;
  /** 是否显示多个时期 */
  showMultiplePeriods?: boolean;
}

// 组件数据
export interface InstitutionalHoldingsSectionData {
  /** 加载状态 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
  /** 机构持股数据 */
  data: CompleteInstitutionalHoldingsData | null;
  /** 刷新数据 */
  refresh: () => Promise<void>;
}

// 表格列配置
export interface InstitutionalHoldingsColumn {
  /** 列标题 */
  title: string;
  /** 数据字段 */
  key: keyof InstitutionalHolding;
  /** 列宽度 */
  width?: string;
  /** 是否可排序 */
  sortable?: boolean;
  /** 格式化函数 */
  formatter?: (value: string) => string;
}
