import http from '../../api/http'

export const factorApi = {
  listFactors() {
    return http.get(`/api/model/factors`)
  },
  getFactorInfo(factor_name: string) {
    return http.get(`/api/model/factors/${encodeURIComponent(factor_name)}/info`)
  },
  computeFactor(params: Record<string, any>) {
    return http.get(`/api/model/compute`, { params })
  },
  classifications() {
    return http.get(`/api/factors/classifications`)
  },
  recommendations() {
    return http.get(`/api/factors/recommendations`)
  }
}

export type FactorApi = typeof factorApi 