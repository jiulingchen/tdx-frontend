import http from '@/api/http'

export const factorApi = {
  async listClassifications() {
    const res = await http.get('/api/model/factor-classification')
    return res.data
  },
  async profile(factor_name: string) {
    const res = await http.get(`/api/factors/profile/${encodeURIComponent(factor_name)}`)
    return res.data
  },
  async recommend(payload: Record<string, any>) {
    const res = await http.post('/api/factors/recommend', payload)
    return res.data
  },
}
