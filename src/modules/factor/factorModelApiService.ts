/**
 * 因子模型API服务
 * 提供因子库管理、因子构造与标准化、模型训练与评估等功能
 */

import http from '@/api/http'
import type {
  Factor,
  FactorClassification,
  FactorConstructionConfig,
  FactorStandardizationConfig,
  ModelTrainingConfig,
  ModelEvaluationResult,
  FactorBacktestResult,
  FactorPerformanceAnalysis
} from './types/factorModelTypes'

/**
 * 因子库管理API服务
 */
export class FactorLibraryApiService {
  /**
   * 获取因子列表
   */
  static async listFactors(params?: {
    category?: string
    keyword?: string
    page?: number
    pageSize?: number
    status?: 'active' | 'inactive' | 'draft'
  }): Promise<{ items: Factor[]; total: number }> {
    try {
      const response = await http.get('/api/model/factors', {
        params: {
          // 后端当前仅支持 page 和 size 参数，其他过滤逻辑需要在前端完成
          page: params?.page || 1,
          size: Math.min(params?.pageSize || 10, 100)
        },
        timeout: 30000
      })

      // 处理不同的响应格式
      let data = response?.data
      
      // 如果 response.data 是对象且包含 data 字段，尝试提取
      if (data && typeof data === 'object' && !Array.isArray(data) && 'data' in data) {
        data = data.data
      }
      
      if (data) {
        // 格式1: data 是数组
        if (Array.isArray(data)) {
          return { items: data, total: data.length }
        }
        // 格式2: data.factors (后端可能返回的格式)
        if (data.factors && Array.isArray(data.factors)) {
          const pagination = data.pagination || {}
          return {
            items: data.factors,
            total: pagination.total || pagination.count || data.factors.length
          }
        }
        // 格式3: data.items
        if (data.items && Array.isArray(data.items)) {
          return {
            items: data.items,
            total: data.total || data.count || data.items.length
          }
        }
        // 格式4: data.data
        if (data.data && Array.isArray(data.data)) {
          return {
            items: data.data,
            total: data.total || data.count || data.data.length
          }
        }
        // 格式5: data.list
        if (data.list && Array.isArray(data.list)) {
          return {
            items: data.list,
            total: data.total || data.count || data.list.length
          }
        }
        // 格式6: data.results
        if (data.results && Array.isArray(data.results)) {
          return {
            items: data.results,
            total: data.total || data.count || data.results.length
          }
        }
      }
      
      console.warn('[FactorModelApiService] listFactors: 无法识别的响应格式')
      return { items: [], total: 0 }
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取因子列表失败:', error)
      throw error
    }
  }

  /**
   * 获取因子详情
   * 注意：后端没有提供此接口，此方法已废弃
   * 请使用 useFactorModel 中的 loadFactorInfo，它会从已加载的因子列表中查找
   */
  static async getFactorInfo(factorName: string): Promise<Factor> {
    // 后端没有提供此接口，抛出错误提示使用其他方法
    throw new Error(`后端未提供因子详情接口。请从已加载的因子列表中查找因子 "${factorName}"`)
  }

  /**
   * 获取因子分类
   */
  static async listClassifications(): Promise<FactorClassification[]> {
    try {
      const response = await http.get('/api/model/factor-classification', {
        timeout: 30000
      })

      // 处理不同的响应格式
      let data = response?.data
      
      // 如果 response.data 是对象且包含 data 字段，尝试提取
      if (data && typeof data === 'object' && !Array.isArray(data) && 'data' in data) {
        data = data.data
      }
      
      if (data) {
        // 格式1: data 是数组
        if (Array.isArray(data)) {
          return data
        }
        // 格式2: data.classifications (后端实际返回的格式)
        if (data.classifications) {
          if (Array.isArray(data.classifications)) {
            return data.classifications
          } else if (typeof data.classifications === 'object') {
            // 如果是对象，尝试转换为数组
            // 可能是 {id: {...}, id2: {...}} 或 {key: value} 格式
            const classificationsArray = Object.entries(data.classifications).map(([key, value]) => {
              if (typeof value === 'object' && value !== null) {
                return { id: key, ...value as any }
              }
              return { id: key, name: value }
            })
            return classificationsArray
          }
        }
        // 格式4: data.data
        if (data.data && Array.isArray(data.data)) {
          return data.data
        }
        // 格式5: data.list
        if (data.list && Array.isArray(data.list)) {
          return data.list
        }
        // 格式6: data.results
        if (data.results && Array.isArray(data.results)) {
          return data.results
        }
      }
      
      console.warn('[FactorModelApiService] listClassifications: 无法识别的响应格式')
      return []
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取因子分类失败:', error)
      return []
    }
  }

  /**
   * 创建因子
   */
  static async createFactor(factor: Partial<Factor>): Promise<Factor> {
    try {
      const response = await http.post('/api/model/factors', factor, {
        timeout: 30000
      })

      return response.data || response.data?.data || response.data?.factor
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('创建因子失败:', error)
      throw error
    }
  }

  /**
   * 更新因子
   */
  static async updateFactor(factorName: string, factor: Partial<Factor>): Promise<Factor> {
    try {
      const response = await http.put(`/api/model/factors/${encodeURIComponent(factorName)}`, factor, {
        timeout: 30000
      })

      return response.data || response.data?.data || response.data?.factor
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('更新因子失败:', error)
      throw error
    }
  }

  /**
   * 删除因子
   */
  static async deleteFactor(factorName: string): Promise<void> {
    try {
      await http.delete(`/api/model/factors/${encodeURIComponent(factorName)}`, {
        timeout: 30000
      })
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('删除因子失败:', error)
      throw error
    }
  }
}

/**
 * 因子构造与标准化API服务
 */
export class FactorConstructionApiService {
  /**
   * 构造因子
   */
  static async constructFactor(config: FactorConstructionConfig): Promise<{
    factorName: string
    data: Array<{ date: string; symbol: string; value: number }>
    statistics: {
      count: number
      mean: number
      std: number
      min: number
      max: number
    }
  }> {
    try {
      const response = await http.post('/api/model/factors/construct', config, {
        timeout: 60000 // 因子构造可能需要较长时间
      })

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('构造因子失败:', error)
      throw error
    }
  }

  /**
   * 标准化因子
   */
  static async standardizeFactor(
    config: FactorStandardizationConfig
  ): Promise<{
    factorName: string
    standardizedFactorName: string
    data: Array<{ date: string; symbol: string; value: number }>
  }> {
    try {
      const response = await http.post(
        '/api/model/factors/standardize',
        config,
        {
          timeout: 60000
        }
      )

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('标准化因子失败:', error)
      throw error
    }
  }

  /**
   * 计算因子值
   */
  static async computeFactor(params: {
    factorName: string
    parameters?: Record<string, any>
    symbols?: string[]
    startDate?: string
    endDate?: string
  }): Promise<Array<{ date: string; symbol: string; value: number }>> {
    try {
      const response = await http.get('/api/model/compute', {
        params: {
          factor_name: params.factorName,
          ...params.parameters,
          symbols: params.symbols?.join(','),
          start_date: params.startDate,
          end_date: params.endDate
        },
        timeout: 60000
      })

      // 处理不同的响应格式
      if (response?.data) {
        if (Array.isArray(response.data)) {
          return response.data
        }
        if (response.data.data && Array.isArray(response.data.data)) {
          return response.data.data
        }
        if (response.data.values && Array.isArray(response.data.values)) {
          return response.data.values
        }
      }

      return []
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('计算因子失败:', error)
      throw error
    }
  }
}

/**
 * 模型训练与评估API服务
 */
export class ModelTrainingApiService {
  /**
   * 训练模型
   */
  static async trainModel(config: ModelTrainingConfig): Promise<{
    modelId: string
    modelName: string
    status: 'training' | 'completed' | 'failed'
    progress?: number
  }> {
    try {
      const response = await http.post('/api/model/train', config, {
        timeout: 300000 // 模型训练可能需要很长时间
      })

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('训练模型失败:', error)
      throw error
    }
  }

  /**
   * 获取模型训练状态
   */
  static async getTrainingStatus(modelId: string): Promise<{
    modelId: string
    status: 'training' | 'completed' | 'failed'
    progress: number
    message?: string
  }> {
    try {
      const response = await http.get(`/api/model/train/${encodeURIComponent(modelId)}/status`, {
        timeout: 30000
      })

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取训练状态失败:', error)
      throw error
    }
  }

  /**
   * 评估模型
   */
  static async evaluateModel(modelName: string, params?: {
    factorReturns?: Record<string, number[]>
    config?: Record<string, any>
    testStartDate?: string
    testEndDate?: string
  }): Promise<ModelEvaluationResult> {
    try {
      const payload: Record<string, any> = {
        model_name: modelName,
        factor_returns: params?.factorReturns ?? {},
        config: params?.config ?? {}
      }
      if (params?.testStartDate) {
        payload.test_start_date = params.testStartDate
        payload.testStartDate = params.testStartDate
      }
      if (params?.testEndDate) {
        payload.test_end_date = params.testEndDate
        payload.testEndDate = params.testEndDate
      }

      const response = await http.post(
        '/api/model/evaluate',
        payload,
        { timeout: 120000 }
      )

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('评估模型失败:', error)
      throw error
    }
  }

  /**
   * 获取模型列表
   */
  static async listModels(params?: {
    keyword?: string
    page?: number
    pageSize?: number
  }): Promise<{ items: any[]; total: number }> {
    try {
      const page = params?.page || 1
      const pageSize = params?.pageSize || 10
      const keyword = (params?.keyword || '').trim().toLowerCase()

      // 若提供了 keyword，则前端自行聚合+过滤+分页，避免后端不支持 keyword 造成“伪命题”
      if (keyword) {
        let all: any[] = []
        let curPage = 1
        const size = 100
        let hasMore = true

        while (hasMore && curPage <= 50) {
          const resp = await http.get('/api/model/models', {
            params: { page: curPage, size },
            timeout: 30000
          })

          let data = resp?.data
          if (data && typeof data === 'object' && !Array.isArray(data) && 'data' in data) {
            data = data.data
          }

          let chunk: any[] = []
          let pagination: any = {}
          if (Array.isArray(data)) {
            chunk = data
            pagination = { total: data.length, has_more: false }
          } else if (data?.models && Array.isArray(data.models)) {
            chunk = data.models
            pagination = data.pagination || {}
          } else if (data?.items && Array.isArray(data.items)) {
            chunk = data.items
            pagination = { total: data.total, has_more: (data.items.length === size) }
          } else if (data?.data && Array.isArray(data.data)) {
            chunk = data.data
            pagination = { total: data.total, has_more: (data.data.length === size) }
          } else if (data?.list && Array.isArray(data.list)) {
            chunk = data.list
            pagination = { total: data.total, has_more: (data.list.length === size) }
          } else if (data?.results && Array.isArray(data.results)) {
            chunk = data.results
            pagination = { total: data.total, has_more: (data.results.length === size) }
          }

          all = all.concat(chunk)
          const total = Number(pagination?.total ?? all.length)
          const has_more_flag = Boolean(pagination?.has_more ?? (chunk.length === size && all.length < total))
          hasMore = has_more_flag
          curPage += 1
        }

        // 本地过滤
        const filtered = all.filter((m: any) => {
          const name = (m?.name || '').toString().toLowerCase()
          const desc = (m?.description || '').toString().toLowerCase()
          const typ = (m?.type || '').toString().toLowerCase()
          return name.includes(keyword) || desc.includes(keyword) || typ.includes(keyword)
        })

        const total = filtered.length
        const start = (page - 1) * pageSize
        const end = start + pageSize
        const items = filtered.slice(start, end)
        return { items, total }
      }

      // 无 keyword，直接走后端分页
      const response = await http.get('/api/model/models', {
        params: {
          page,
          size: pageSize
        },
        timeout: 30000
      })

      let data = response?.data
      if (data && typeof data === 'object' && !Array.isArray(data) && 'data' in data) {
        data = data.data
      }

      if (data) {
        if (Array.isArray(data)) {
          return { items: data, total: data.length }
        }
        if (data.models && Array.isArray(data.models)) {
          const pagination = data.pagination || {}
          return {
            items: data.models,
            total: pagination.total || pagination.count || data.models.length
          }
        }
        if (data.items && Array.isArray(data.items)) {
          return {
            items: data.items,
            total: data.total || data.count || data.items.length
          }
        }
        if (data.data && Array.isArray(data.data)) {
          return {
            items: data.data,
            total: data.total || data.count || data.data.length
          }
        }
        if (data.list && Array.isArray(data.list)) {
          return {
            items: data.list,
            total: data.total || data.count || data.list.length
          }
        }
        if (data.results && Array.isArray(data.results)) {
          return {
            items: data.results,
            total: data.total || data.count || data.results.length
          }
        }
      }

      console.warn('[FactorModelApiService] listModels: 无法识别的响应格式')
      return { items: [], total: 0 }
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取模型列表失败:', error)
      return { items: [], total: 0 }
    }
  }

  /**
   * 获取模型详情
   */
  static async getModelInfo(modelId: string): Promise<any> {
    try {
      const response = await http.get(`/api/model/models/${encodeURIComponent(modelId)}`, {
        timeout: 30000
      })

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取模型详情失败:', error)
      throw error
    }
  }
}

/**
 * 因子回测API服务
 */
export class FactorBacktestApiService {
  /**
   * 运行因子回测
   */
  static async runBacktest(params: {
    factorName: string
    parameters?: Record<string, any>
    startDate: string
    endDate: string
    universe?: string[]
    rebalancePeriod?: 'daily' | 'weekly' | 'monthly'
    longShort?: boolean
  }): Promise<FactorBacktestResult> {
    try {
      // 规范化请求体，避免服务端校验报错
      const payload = {
        factorName: params.factorName,
        parameters: params.parameters ?? {},
        startDate: params.startDate,
        endDate: params.endDate,
        universe: params.universe,
        rebalancePeriod: params.rebalancePeriod,
        longShort: params.longShort
      }
      const response = await http.post('/api/model/factors/backtest', payload, {
        timeout: 300000 // 回测可能需要较长时间
      })

      // 兼容多种响应格式：优先取 data，否则取根对象
      const raw = (response?.data && typeof response.data === 'object' && 'data' in response.data)
        ? (response.data as any).data
        : response?.data

      // 后端可能返回旧格式（直接包含 metrics/equityCurve 等）或新包装格式（performance_metrics/risk_metrics）
      if (raw && raw.metrics && raw.equityCurve) {
        return raw as FactorBacktestResult
      }

      // 新格式映射：将 performance_metrics + risk_metrics 转换为前端所需的 metrics
      const perf = raw?.performance_metrics || {}
      const risk = raw?.risk_metrics || {}
      const config = raw?.config || {}

      const factorName =
        raw?.factorName ||
        config?.factorName ||
        (Array.isArray(config?.factors) ? config.factors[0] : undefined) ||
        params.factorName

      const startDate =
        raw?.startDate ||
        config?.startDate ||
        config?.start_date ||
        params.startDate

      const endDate =
        raw?.endDate ||
        config?.endDate ||
        config?.end_date ||
        params.endDate

      const normalized: FactorBacktestResult = {
        factorName: factorName || params.factorName,
        startDate: startDate || params.startDate,
        endDate: endDate || params.endDate,
        metrics: {
          totalReturn: Number(perf.total_return ?? 0),
          annualizedReturn: Number(perf.annual_return ?? perf.annualized_return ?? 0),
          sharpeRatio: Number(perf.sharpe_ratio ?? 0),
          sortinoRatio: Number(perf.sortino_ratio ?? 0),
          calmarRatio: Number(perf.calmar_ratio ?? 0),
          maxDrawdown: Math.abs(Number(risk.max_drawdown ?? 0)),
          volatility: Number(perf.volatility ?? 0),
          winRate: Number(risk.win_rate ?? 0),
          ic: Number(perf.ic ?? 0),
          ir: Number(perf.information_ratio ?? perf.ir ?? 0),
          rankIc: Number(perf.rank_ic ?? 0)
        },
        advancedMetrics: {
          trackingError: perf.tracking_error != null ? Number(perf.tracking_error) : undefined,
          beta: perf.beta != null ? Number(perf.beta) : undefined,
          alpha: perf.alpha != null ? Number(perf.alpha) : undefined,
          var95: risk.var_95 != null ? Number(risk.var_95) : undefined,
          cvar95: risk.cvar_95 != null ? Number(risk.cvar_95) : undefined,
          downsideDeviation: risk.downside_deviation != null ? Number(risk.downside_deviation) : undefined,
          upsideCapture: risk.upside_capture != null ? Number(risk.upside_capture) : undefined,
          downsideCapture: risk.downside_capture != null ? Number(risk.downside_capture) : undefined,
          profitFactor: risk.profit_factor != null ? Number(risk.profit_factor) : undefined,
          averageWin: risk.average_win != null ? Number(risk.average_win) : undefined,
          averageLoss: risk.average_loss != null ? Number(risk.average_loss) : undefined
        },
        config: {
          mode: config?.mode,
          factors: Array.isArray(config?.factors) ? config.factors : undefined,
          rebalancePeriod: config?.rebalancePeriod ?? config?.rebalance_frequency,
          transactionCost: config?.transaction_cost,
          riskFreeRate: config?.risk_free_rate,
          lookbackWindow: config?.lookback_window,
          useQualityScores: config?.use_quality_scores
        },
        equityCurve: Array.isArray(raw?.equityCurve) ? raw.equityCurve : [],
        drawdownCurve: Array.isArray(raw?.drawdownCurve) ? raw.drawdownCurve : [],
        returns: Array.isArray(raw?.returns) ? raw.returns : []
      }

      return normalized
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      // 尝试输出后端422的详细信息，便于定位问题
      const resp = error?.response
      if (resp) {
        // 兼容 FastAPI 校验错误格式与自定义错误格式
        const details = resp.data?.detail || resp.data?.details || resp.data
        console.error('运行因子回测失败(HTTP %s):', resp.status, details)
      } else {
        console.error('运行因子回测失败:', error)
      }
      throw error
    }
  }

  /**
   * 获取因子性能分析
   */
  static async getPerformanceAnalysis(
    factorName: string,
    params?: {
      startDate?: string
      endDate?: string
      period?: string
    }
  ): Promise<FactorPerformanceAnalysis> {
    try {
      const response = await http.get(
        `/api/model/factors/${encodeURIComponent(factorName)}/performance`,
        {
          params: {
            start_date: params?.startDate,
            end_date: params?.endDate,
            period: params?.period
          },
          timeout: 60000
        }
      )

      return response.data || response.data?.data
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取因子性能分析失败:', error)
      throw error
    }
  }

  /**
   * 获取因子性能时序（后端新增：POST /api/model/factors/performance）
   * 请求体示例：{ alpha_name: "alpha1", start_date: "2025-10-31", end_date: "2025-11-10" }
   */
  static async getFactorPerformance(params: {
    alphaName: string
    startDate: string
    endDate: string
  }): Promise<Array<{ date: string; value: number }>> {
    try {
      const payload = {
        alpha_name: params.alphaName,
        start_date: params.startDate,
        end_date: params.endDate
      }
      const response = await http.post('/api/model/factors/performance', payload, {
        timeout: 60000
      })

      const raw = response?.data

      // 常见格式兼容
      // 1) { data: [...] }
      if (raw && Array.isArray(raw.data)) {
        return raw.data
      }
      // 2) 直接返回数组 [...]
      if (Array.isArray(raw)) {
        return raw
      }
      // 3) { values: [...] } 或 { series: [...] }
      if (raw?.values && Array.isArray(raw.values)) {
        return raw.values
      }
      if (raw?.series && Array.isArray(raw.series)) {
        return raw.series
      }
      // 4) { result: [...] }
      if (raw?.result && Array.isArray(raw.result)) {
        return raw.result
      }

      return []
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const resp = error?.response
      if (resp) {
        console.error('获取因子性能失败(HTTP %s):', resp.status, resp.data?.detail || resp.data)
      } else {
        console.error('获取因子性能失败:', error)
      }
      throw error
    }
  }
}

/**
 * 因子模型API服务统一入口
 */
export class FactorModelApiService {
  static readonly library = FactorLibraryApiService
  static readonly construction = FactorConstructionApiService
  static readonly training = ModelTrainingApiService
  static readonly backtest = FactorBacktestApiService
}

// 导出默认实例
export default FactorModelApiService

