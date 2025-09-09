import http from '../../api/http'

export interface StrategyParamSchemaField {
  name: string
  type?: string
  required?: boolean
  description?: string
  default?: any
  enum?: any[]
}

export interface StrategyInfo {
  name: string
  description?: string
  version?: string
  author?: string
  tags?: string[]
  params?: Record<string, StrategyParamSchemaField>
  examples?: Array<{ title?: string; params: Record<string, any> }>
  is_builtin?: boolean
}

export interface StrategyDetailResponse {
  items: StrategyInfo[]
}

export interface StrategyRunRequest {
  model_name: string
  symbols: string[]
  market: 'cn' | 'us' | string
  params: Record<string, any>
}

export interface StrategySignal {
  symbol: string
  market: string
  signal: string
  confidence?: number
  timestamp?: string
  [k: string]: any
}

export const strategyApi = {
  async listDetail(): Promise<StrategyDetailResponse> {
    const res = await http.get('/api/strategy/models/detail')
    const data = res.data
    if (Array.isArray(data)) {
      return { items: data as StrategyInfo[] }
    }
    if (data && Array.isArray((data as any).items)) {
      return { items: (data as any).items }
    }
    return { items: [] }
  },
  async list(): Promise<{ items: string[] }> {
    const res = await http.get('/api/strategy/models')
    const data = res.data
    if (Array.isArray(data)) return { items: data as string[] }
    if (data && Array.isArray((data as any).items)) return { items: (data as any).items }
    return { items: [] }
  },
  async run(payload: StrategyRunRequest): Promise<{ items?: StrategySignal[]; data?: any }> {
    const res = await http.post('/api/strategy/run', payload)
    return res.data
  },
  async reloadModels(): Promise<{ ok: boolean }> {
    const res = await http.post('/api/strategy/models/reload', {})
    return res.data || { ok: true }
  },
} 