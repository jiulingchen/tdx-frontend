/**
 * 因子模型服务类型定义
 */

// 因子基本信息
export interface Factor {
  id: string
  name: string
  description: string
  category: string
  subcategory?: string
  parameters: FactorParameter[]
  version: string
  author: string
  status: 'active' | 'inactive' | 'draft'
  created_at: string
  updated_at: string
}

// 因子参数
export interface FactorParameter {
  name: string
  type: 'number' | 'string' | 'boolean' | 'select'
  default: any
  required: boolean
  description: string
  options?: any[]
  min?: number
  max?: number
}

// 因子分类
export interface FactorClassification {
  id: string
  name: string
  category: string
  subcategory?: string
  description: string
  factors: Factor[]
}

// 因子构造配置
export interface FactorConstructionConfig {
  factorName: string
  parameters: Record<string, any>
  universe?: string[]
  startDate?: string
  endDate?: string
  normalization?: 'zscore' | 'minmax' | 'rank' | 'none'
  winsorization?: {
    enabled: boolean
    lower: number
    upper: number
  }
}

// 因子标准化配置
export interface FactorStandardizationConfig {
  factorName: string // 因子名称
  method: 'zscore' | 'minmax' | 'rank' | 'robust'
  groupBy?: string[] // 分组标准化，如按行业、市值等
  timeWindow?: number // 滚动窗口大小
  params?: Record<string, any> // 标准化方法的额外参数
}

// 模型训练配置
export interface ModelTrainingConfig {
  modelName: string
  factors: string[] // 因子列表
  target: string // 目标变量
  method: 'linear' | 'ridge' | 'lasso' | 'elastic_net' | 'random_forest' | 'xgboost' | 'neural_network'
  parameters: Record<string, any>
  trainStartDate: string
  trainEndDate: string
  testStartDate?: string
  testEndDate?: string
  validationMethod?: 'holdout' | 'kfold' | 'timeseries'
  validationParams?: Record<string, any>
}

// 模型评估结果
export interface ModelEvaluationResult {
  modelId: string
  modelName: string
  metrics: {
    // 回归指标
    mse?: number
    rmse?: number
    mae?: number
    r2?: number
    // 分类指标
    accuracy?: number
    precision?: number
    recall?: number
    f1?: number
    auc?: number
    // 因子相关指标
    ic?: number // 信息系数
    ir?: number // 信息比率
    rankIc?: number // 排序IC
    turnover?: number // 换手率
  }
  featureImportance?: Array<{
    factor: string
    importance: number
  }>
  predictions?: Array<{
    date: string
    predicted: number
    actual?: number
  }>
  createdAt: string
}

// 因子回测结果
export interface FactorBacktestResult {
  factorName: string
  startDate: string
  endDate: string
  metrics: {
    totalReturn: number
    annualizedReturn: number
    sharpeRatio: number
    sortinoRatio: number
    calmarRatio: number
    maxDrawdown: number
    volatility: number
    winRate: number
    ic: number
    ir: number
    rankIc: number
  }
  /**
   * 高级指标（从后端 performance_metrics/risk_metrics 衍生）
   */
  advancedMetrics?: {
    trackingError?: number
    beta?: number
    alpha?: number
    var95?: number
    cvar95?: number
    downsideDeviation?: number
    upsideCapture?: number
    downsideCapture?: number
    profitFactor?: number
    averageWin?: number
    averageLoss?: number
  }
  /**
   * 回测配置信息（回显）
   */
  config?: {
    mode?: 'single_factor' | 'multi_factor'
    factors?: string[]
    rebalancePeriod?: 'daily' | 'weekly' | 'monthly'
    transactionCost?: number
    riskFreeRate?: number
    lookbackWindow?: number
    useQualityScores?: boolean
  }
  equityCurve: Array<{
    date: string
    value: number
  }>
  drawdownCurve: Array<{
    date: string
    value: number
  }>
  returns: Array<{
    date: string
    return: number
  }>
}

// 因子性能分析
export interface FactorPerformanceAnalysis {
  factorName: string
  period: string
  statistics: {
    mean: number
    std: number
    min: number
    max: number
    median: number
    skewness: number
    kurtosis: number
  }
  distribution: Array<{
    bin: string
    count: number
  }>
  timeSeries: Array<{
    date: string
    value: number
  }>
  correlation?: Array<{
    factor: string
    correlation: number
  }>
}


