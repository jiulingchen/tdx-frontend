import http from '../../api/http'

export const portfolioApi = {
  getRiskParityMethods() {
    return http.get(`/api/factor-risk-parity/methods`)
  },
  optimizeRiskParity(body: Record<string, any>) {
    return http.post(`/api/factor-risk-parity/optimize`, body)
  },
  getFactorPortfolioMethods() {
    return http.get(`/api/factor-portfolio-strategy/methods`)
  },
  runFactorPortfolio(body: Record<string, any>) {
    return http.post(`/api/factor-portfolio-strategy/run`, body)
  }
}

export type PortfolioApi = typeof portfolioApi