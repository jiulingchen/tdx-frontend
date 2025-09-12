// 公司基本信息状态管理
import { defineStore } from 'pinia'
import { requestWithRetry } from '../../api'
import { marketCache } from '../../utils/cache'

export interface CompanyProfileState {
  // 公司信息
  companyProfiles: Record<string, any>
  // 加载状态
  loading: {
    companyProfile: boolean
  }
  // 错误信息
  errors: {
    companyProfile: string | null
  }
}

export const useCompanyProfileStore = defineStore('companyProfile', {
  state: (): CompanyProfileState => ({
    companyProfiles: {},
    loading: {
      companyProfile: false
    },
    errors: {
      companyProfile: null
    }
  }),

  getters: {
    // 获取指定公司的基本信息
    getCompanyProfile: (state) => (symbol: string): any => {
      return state.companyProfiles[symbol] || null
    }
  },

  actions: {
    /**
     * 获取公司基本信息
     * 根据开发计划：/api/market/company-profile - 获取公司基本信息
     */
    async fetchCompanyProfile(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.companyProfile = true
      this.errors.companyProfile = null

      try {
        // 临时禁用缓存以便测试
        // 检查缓存
        // const cacheKey = `company-profile:${symbol}:${market}`
        // const cached = marketCache.get(cacheKey)
        // if (cached) {
        //   this.companyProfiles[symbol] = cached
        //   this.loading.companyProfile = false
        //   return cached
        // }

        const profile = await requestWithRetry<any>({
          url: '/api/market/company-profile',  // 修复URL，移除重复的/api前缀
          method: 'GET',
          params: { symbol, market }
        })

        this.companyProfiles[symbol] = profile
        
        // 缓存30分钟
        // marketCache.set(cacheKey, profile, 1800000)

        // 清除错误
        this.errors.companyProfile = null
        return profile
      } catch (error: any) {
        // 检查是否是取消的请求，如果是则不显示错误
        if (error?.code === 'ERR_CANCELED' || (error?.message && error.message.includes('canceled'))) {
          // 请求被取消是正常行为，不显示错误
          console.debug('Request canceled (normal behavior):', error.message)
          // 不设置错误状态，直接返回
          return null
        }
        
        const errorMessage = error?.message || '获取公司信息失败'
        this.errors.companyProfile = errorMessage
        // console.error('Failed to fetch company profile:', error)
        throw error
      } finally {
        this.loading.companyProfile = false
      }
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.companyProfiles[symbol]

      // 清除缓存
      marketCache.delete(`company-profile:${symbol}`)
    },

    clearAll() {
      this.companyProfiles = {}
      this.errors = {
        companyProfile: null
      }

      // 清除缓存
      marketCache.clear()
    },

    // 错误管理
    clearError() {
      this.errors.companyProfile = null
    }
  }
})