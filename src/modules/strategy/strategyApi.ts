import http from '../../api/http'

export const strategyApi = {
  listModels() {
    return http.get(`/api/strategy/models`)
  },
  modelsDetail() {
    return http.get(`/api/strategy/models/detail`)
  },
  run(body: Record<string, any>) {
    return http.post(`/api/strategy/run`, body)
  },
  reload() {
    return http.post(`/api/strategy/models/reload`)
  }
}

export type StrategyApi = typeof strategyApi