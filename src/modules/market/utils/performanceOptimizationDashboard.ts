/**
 * 性能优化仪表板
 * 为经营分析Tab提供实时性能监控和优化建议
 */

import { advancedPerformanceOptimizer } from './advancedPerformanceOptimizer'
import { businessAnalysisCache, tableDataCache } from './smartCacheManager'
import { componentLazyLoader } from './componentLazyLoader'

interface PerformanceDashboardData {
  timestamp: number
  metrics: {
    renderTime: number
    memoryUsage: number
    domNodes: number
    cacheHitRate: number
    componentLoadTime: number
  }
  suggestions: Array<{
    type: 'critical' | 'warning' | 'info'
    title: string
    description: string
    impact: 'high' | 'medium' | 'low'
    action: string
  }>
  cacheStats: {
    businessAnalysis: any
    tableData: any
  }
  componentStats: any
}

class PerformanceOptimizationDashboard {
  private data: PerformanceDashboardData[] = []
  private maxDataPoints = 50
  private updateInterval: number | null = null
  private isMonitoring = false

  /**
   * 开始监控
   */
  startMonitoring(intervalMs: number = 5000) {
    if (this.isMonitoring) {
      return
    }

    this.isMonitoring = true
    advancedPerformanceOptimizer.startMonitoring()

    this.updateInterval = setInterval(() => {
      this.collectMetrics()
    }, intervalMs)
  }

  /**
   * 停止监控
   */
  stopMonitoring() {
    if (!this.isMonitoring) {
      return
    }

    this.isMonitoring = false
    advancedPerformanceOptimizer.stopMonitoring()

    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
  }

  /**
   * 收集性能指标
   */
  private collectMetrics() {
    const metrics = advancedPerformanceOptimizer.getMetrics()
    const suggestions = advancedPerformanceOptimizer.getOptimizationSuggestions()
    const cacheStats = {
      businessAnalysis: businessAnalysisCache.getStats(),
      tableData: tableDataCache.getStats()
    }
    const componentStats = componentLazyLoader.getStats()

    const dashboardData: PerformanceDashboardData = {
      timestamp: Date.now(),
      metrics: {
        renderTime: metrics.renderTime,
        memoryUsage: metrics.memoryUsage,
        domNodes: metrics.domNodes,
        cacheHitRate: metrics.cacheHitRate,
        componentLoadTime: componentStats.avgLoadTime
      },
      suggestions,
      cacheStats,
      componentStats
    }

    this.data.push(dashboardData)

    // 保持数据点数量在限制内
    if (this.data.length > this.maxDataPoints) {
      this.data.shift()
    }
  }

  /**
   * 获取当前性能状态
   */
  getCurrentStatus() {
    if (this.data.length === 0) {
      return null
    }

    const latest = this.data[this.data.length - 1]
    if (!latest) {
      return null
    }

    const isOptimal = advancedPerformanceOptimizer.isPerformanceOptimal()

    return {
      isOptimal,
      metrics: latest.metrics,
      suggestions: latest.suggestions,
      cacheStats: latest.cacheStats,
      componentStats: latest.componentStats,
      timestamp: latest.timestamp
    }
  }

  /**
   * 获取性能趋势
   */
  getPerformanceTrend() {
    if (this.data.length < 2) {
      return null
    }

    const recent = this.data.slice(-10) // 最近10个数据点
    const trends = {
      renderTime: this.calculateTrend(recent.map(d => d.metrics.renderTime)),
      memoryUsage: this.calculateTrend(recent.map(d => d.metrics.memoryUsage)),
      domNodes: this.calculateTrend(recent.map(d => d.metrics.domNodes)),
      cacheHitRate: this.calculateTrend(recent.map(d => d.metrics.cacheHitRate))
    }

    return trends
  }

  /**
   * 计算趋势（正数表示上升，负数表示下降）
   */
  private calculateTrend(values: number[]): number {
    if (values.length < 2) {
      return 0
    }

    const first = values[0]
    const last = values[values.length - 1]
    
    if (first === undefined || last === undefined || first === 0) {
      return 0
    }
    
    return ((last - first) / first) * 100
  }

  /**
   * 生成性能报告
   */
  generateReport(): string {
    const status = this.getCurrentStatus()
    const trend = this.getPerformanceTrend()

    if (!status) {
      return '暂无性能数据'
    }

    let report = `
=== 经营分析Tab性能报告 ===
生成时间: ${new Date(status.timestamp).toLocaleString()}

📊 当前状态: ${status.isOptimal ? '✅ 优秀' : '⚠️ 需要优化'}

📈 性能指标:
- 渲染时间: ${status.metrics.renderTime.toFixed(2)}ms
- 内存使用: ${status.metrics.memoryUsage.toFixed(2)}MB
- DOM节点数: ${status.metrics.domNodes}
- 缓存命中率: ${status.metrics.cacheHitRate.toFixed(1)}%
- 组件加载时间: ${status.metrics.componentLoadTime.toFixed(2)}ms

📊 缓存统计:
- 经营分析缓存: ${status.cacheStats.businessAnalysis.size} 项, ${(status.cacheStats.businessAnalysis.totalSize / 1024 / 1024).toFixed(2)}MB
- 表格数据缓存: ${status.cacheStats.tableData.size} 项, ${(status.cacheStats.tableData.totalSize / 1024 / 1024).toFixed(2)}MB

🚀 组件统计:
- 已加载组件: ${status.componentStats.loadedCount}
- 失败组件: ${status.componentStats.failedCount}
- 平均加载时间: ${status.componentStats.avgLoadTime.toFixed(2)}ms
`

    if (trend) {
      report += `
📈 性能趋势 (最近10次测量):
- 渲染时间: ${trend.renderTime > 0 ? '↗️' : '↘️'} ${Math.abs(trend.renderTime).toFixed(1)}%
- 内存使用: ${trend.memoryUsage > 0 ? '↗️' : '↘️'} ${Math.abs(trend.memoryUsage).toFixed(1)}%
- DOM节点: ${trend.domNodes > 0 ? '↗️' : '↘️'} ${Math.abs(trend.domNodes).toFixed(1)}%
- 缓存命中率: ${trend.cacheHitRate > 0 ? '↗️' : '↘️'} ${Math.abs(trend.cacheHitRate).toFixed(1)}%
`
    }

    if (status.suggestions.length > 0) {
      report += `
🎯 优化建议 (${status.suggestions.length}条):
`
      status.suggestions.forEach((suggestion, index) => {
        const icon = suggestion.type === 'critical' ? '🔴' : 
                     suggestion.type === 'warning' ? '🟡' : '🔵'
        report += `
${index + 1}. ${icon} ${suggestion.title} (${suggestion.impact}影响)
   ${suggestion.description}
   建议: ${suggestion.action}
`
      })
    }

    return report
  }

  /**
   * 获取历史数据
   */
  getHistoricalData() {
    return [...this.data]
  }

  /**
   * 清除历史数据
   */
  clearHistory() {
    this.data = []
  }

  /**
   * 导出性能数据
   */
  exportData() {
    return {
      timestamp: Date.now(),
      data: this.data,
      summary: this.getCurrentStatus(),
      trend: this.getPerformanceTrend()
    }
  }
}

// 创建全局实例
export const performanceDashboard = new PerformanceOptimizationDashboard()

// 便捷函数
export const performanceUtils = {
  /**
   * 启动性能监控
   */
  startMonitoring: () => performanceDashboard.startMonitoring(),

  /**
   * 停止性能监控
   */
  stopMonitoring: () => performanceDashboard.stopMonitoring(),

  /**
   * 获取性能状态
   */
  getStatus: () => performanceDashboard.getCurrentStatus(),

  /**
   * 生成性能报告
   */
  generateReport: () => performanceDashboard.generateReport(),

  /**
   * 检查性能是否达标
   */
  isOptimal: () => {
    const status = performanceDashboard.getCurrentStatus()
    return status?.isOptimal ?? false
  }
}
