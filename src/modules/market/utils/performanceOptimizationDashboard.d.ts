/**
 * 性能优化仪表板
 * 为经营分析Tab提供实时性能监控和优化建议
 */
interface PerformanceDashboardData {
    timestamp: number;
    metrics: {
        renderTime: number;
        memoryUsage: number;
        domNodes: number;
        cacheHitRate: number;
        componentLoadTime: number;
    };
    suggestions: Array<{
        type: 'critical' | 'warning' | 'info';
        title: string;
        description: string;
        impact: 'high' | 'medium' | 'low';
        action: string;
    }>;
    cacheStats: {
        businessAnalysis: any;
        tableData: any;
    };
    componentStats: any;
}
declare class PerformanceOptimizationDashboard {
    private data;
    private maxDataPoints;
    private updateInterval;
    private isMonitoring;
    /**
     * 开始监控
     */
    startMonitoring(intervalMs?: number): void;
    /**
     * 停止监控
     */
    stopMonitoring(): void;
    /**
     * 收集性能指标
     */
    private collectMetrics;
    /**
     * 获取当前性能状态
     */
    getCurrentStatus(): {
        isOptimal: boolean;
        metrics: {
            renderTime: number;
            memoryUsage: number;
            domNodes: number;
            cacheHitRate: number;
            componentLoadTime: number;
        };
        suggestions: {
            type: "critical" | "warning" | "info";
            title: string;
            description: string;
            impact: "high" | "medium" | "low";
            action: string;
        }[];
        cacheStats: {
            businessAnalysis: any;
            tableData: any;
        };
        componentStats: any;
        timestamp: number;
    } | null;
    /**
     * 获取性能趋势
     */
    getPerformanceTrend(): {
        renderTime: number;
        memoryUsage: number;
        domNodes: number;
        cacheHitRate: number;
    } | null;
    /**
     * 计算趋势（正数表示上升，负数表示下降）
     */
    private calculateTrend;
    /**
     * 生成性能报告
     */
    generateReport(): string;
    /**
     * 获取历史数据
     */
    getHistoricalData(): PerformanceDashboardData[];
    /**
     * 清除历史数据
     */
    clearHistory(): void;
    /**
     * 导出性能数据
     */
    exportData(): {
        timestamp: number;
        data: PerformanceDashboardData[];
        summary: {
            isOptimal: boolean;
            metrics: {
                renderTime: number;
                memoryUsage: number;
                domNodes: number;
                cacheHitRate: number;
                componentLoadTime: number;
            };
            suggestions: {
                type: "critical" | "warning" | "info";
                title: string;
                description: string;
                impact: "high" | "medium" | "low";
                action: string;
            }[];
            cacheStats: {
                businessAnalysis: any;
                tableData: any;
            };
            componentStats: any;
            timestamp: number;
        } | null;
        trend: {
            renderTime: number;
            memoryUsage: number;
            domNodes: number;
            cacheHitRate: number;
        } | null;
    };
}
export declare const performanceDashboard: PerformanceOptimizationDashboard;
export declare const performanceUtils: {
    /**
     * 启动性能监控
     */
    startMonitoring: () => void;
    /**
     * 停止性能监控
     */
    stopMonitoring: () => void;
    /**
     * 获取性能状态
     */
    getStatus: () => {
        isOptimal: boolean;
        metrics: {
            renderTime: number;
            memoryUsage: number;
            domNodes: number;
            cacheHitRate: number;
            componentLoadTime: number;
        };
        suggestions: {
            type: "critical" | "warning" | "info";
            title: string;
            description: string;
            impact: "high" | "medium" | "low";
            action: string;
        }[];
        cacheStats: {
            businessAnalysis: any;
            tableData: any;
        };
        componentStats: any;
        timestamp: number;
    } | null;
    /**
     * 生成性能报告
     */
    generateReport: () => string;
    /**
     * 检查性能是否达标
     */
    isOptimal: () => boolean;
};
export {};
