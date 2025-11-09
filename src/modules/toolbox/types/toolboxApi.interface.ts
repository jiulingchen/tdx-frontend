/**
 * 工具箱API接口定义
 * 用于依赖注入，实现解耦
 */

export interface IToolboxApi {
  getDataQuality(params?: { symbol?: string; market?: string; category?: string; limit?: number }, config?: { timeout?: number }): Promise<any>
  getLogs(params?: { level?: string; limit?: number }): Promise<any>
  getSystemMetrics(): Promise<any>
  getTradingCalendar(params?: { year?: number }): Promise<any>
  getMarketStatus(): Promise<any>
  getDataStatistics(params?: { symbol?: string; market?: string; category?: string; limit?: number }): Promise<any>
  searchSymbols(params: { keyword?: string; market?: string; limit?: number }): Promise<any>
  getMarketHours(): Promise<any>
  getMarketActivity(): Promise<any>
}

