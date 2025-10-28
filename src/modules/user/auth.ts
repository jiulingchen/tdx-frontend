import {defineStore} from 'pinia'
import http from '../../api/http'
import {useConfigStore} from './config'

export interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  expiresAt: number | null
  refreshing: boolean
}

const STORAGE_KEY = 'tdx_auth_tokens'

function nowMs() {
  return Date.now()
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    accessToken: null,
    refreshToken: null,
    expiresAt: null,
    refreshing: false,
  }),
  getters: {
    isAuthenticated: (s) => !!s.accessToken,
    willExpireSoon: (s) => (s.expiresAt ? s.expiresAt - nowMs() < 60_000 : true),
  },
  actions: {
    loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const obj = JSON.parse(raw)
          this.accessToken = obj.accessToken ?? null
          this.refreshToken = obj.refreshToken ?? null
          this.expiresAt = obj.expiresAt ?? null
        }
      } catch {}
    },
    saveToStorage() {
      const obj = {
        accessToken: this.accessToken,
        refreshToken: this.refreshToken,
        expiresAt: this.expiresAt,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj))
    },
    setTokens(accessToken: string, refreshToken?: string | null, expiresInSec?: number) {
      this.accessToken = accessToken
      if (refreshToken !== undefined) this.refreshToken = refreshToken
      if (expiresInSec) this.expiresAt = nowMs() + expiresInSec * 1000
      this.saveToStorage()
      // also sync to config store for existing code path
      const cfg = useConfigStore()
      cfg.setAuthToken(accessToken)
    },
    clear() {
      this.accessToken = null
      this.refreshToken = null
      this.expiresAt = null
      this.refreshing = false
      localStorage.removeItem(STORAGE_KEY)
      const cfg = useConfigStore()
      cfg.clearAuth()
    },
    async refresh(): Promise<boolean> {
      if (this.refreshing) return false
      if (!this.refreshToken) return false
      this.refreshing = true
      try {
        // Expect backend: POST /api/auth/refresh { refresh_token }
        const res = await http.post('/api/auth/refresh', { refresh_token: this.refreshToken })
        const data: any = res.data || {}
        if (data.access_token) {
          const expiresIn = data.expires_in ?? 1800
          this.setTokens(data.access_token, data.refresh_token ?? this.refreshToken, expiresIn)
          return true
        }
        return false
      } catch {
        return false
      } finally {
        this.refreshing = false
      }
    },
  }
})
