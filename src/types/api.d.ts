export interface ApiResponse<T = any> {
    code?: number;
    message?: string;
    details?: any;
    data?: T;
    success?: boolean;
}
export interface PaginationParams {
    page?: number;
    size?: number;
}
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    size: number;
    pages: number;
}
export interface OHLCV {
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    symbol: string;
}
export interface MarketDataRequest {
    symbol: string;
    limit?: number;
    interval?: string;
    start_time?: string;
    end_time?: string;
}
export interface Factor {
    id: string;
    name: string;
    description: string;
    category: string;
    parameters: FactorParameter[];
    version: string;
    author: string;
    created_at: string;
    updated_at: string;
}
export interface FactorParameter {
    name: string;
    type: 'number' | 'string' | 'boolean' | 'select';
    default: any;
    required: boolean;
    description: string;
    options?: any[];
    min?: number;
    max?: number;
}
export interface FactorClassification {
    id: string;
    name: string;
    category: string;
    subcategory?: string;
    description: string;
    factors: Factor[];
}
export interface Strategy {
    id: string;
    name: string;
    description: string;
    type: 'builtin' | 'plugin';
    parameters: StrategyParameter[];
    version: string;
    author: string;
    status: 'active' | 'inactive' | 'deprecated';
    created_at: string;
    updated_at: string;
}
export interface StrategyParameter {
    name: string;
    type: 'number' | 'string' | 'boolean' | 'select' | 'array';
    default: any;
    required: boolean;
    description: string;
    options?: any[];
    min?: number;
    max?: number;
    items?: StrategyParameter;
}
export interface StrategyRunRequest {
    strategy_id: string;
    parameters: Record<string, any>;
    symbols: string[];
    start_date: string;
    end_date: string;
    initial_capital: number;
}
export interface StrategyRunResult {
    id: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled';
    progress: number;
    signals: TradingSignal[];
    performance: PerformanceMetrics;
    logs: string[];
    created_at: string;
    completed_at?: string;
}
export interface TradingSignal {
    timestamp: string;
    symbol: string;
    action: 'buy' | 'sell' | 'hold';
    price: number;
    quantity: number;
    confidence: number;
    reason: string;
}
export interface PerformanceMetrics {
    total_return: number;
    annualized_return: number;
    sharpe_ratio: number;
    max_drawdown: number;
    win_rate: number;
    profit_factor: number;
    calmar_ratio: number;
}
export interface Portfolio {
    id: string;
    name: string;
    description: string;
    strategy_id: string;
    symbols: string[];
    weights: number[];
    rebalance_frequency: string;
    risk_metrics: RiskMetrics;
    created_at: string;
    updated_at: string;
}
export interface RiskMetrics {
    volatility: number;
    var_95: number;
    cvar_95: number;
    beta: number;
    alpha: number;
    tracking_error: number;
    information_ratio: number;
}
export interface GPUNode {
    id: string;
    name: string;
    status: 'online' | 'offline' | 'maintenance';
    gpus: GPU[];
    cpu_usage: number;
    memory_usage: number;
    disk_usage: number;
    last_heartbeat: string;
}
export interface GPU {
    id: string;
    name: string;
    memory_total: number;
    memory_used: number;
    memory_free: number;
    utilization: number;
    temperature: number;
    power_draw: number;
    status: 'idle' | 'busy' | 'error';
}
export interface Task {
    id: string;
    name: string;
    type: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    priority: number;
    node_id: string;
    gpu_id?: string;
    progress: number;
    created_at: string;
    started_at?: string;
    completed_at?: string;
    error_message?: string;
}
export interface ApiError {
    code: string | number;
    message: string;
    details?: any;
    timestamp: string;
    path: string;
    method: string;
}
export interface GetFactorsRequest extends PaginationParams {
    category?: string;
    search?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}
export interface GetStrategiesRequest extends PaginationParams {
    type?: 'builtin' | 'plugin';
    status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}
export interface GetMarketDataRequest {
    symbol: string;
    limit?: number;
    interval?: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
    start_time?: string;
    end_time?: string;
}
export interface GetPortfolioRequest extends PaginationParams {
    strategy_id?: string;
    status?: string;
    search?: string;
}
