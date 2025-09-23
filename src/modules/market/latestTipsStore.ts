// 最新提示状态管理
import { defineStore } from 'pinia'
import { marketApi } from './marketApi'
import { parseLatestTips } from './latestTipsParser'

export interface LatestTipsState {
  // 最新提示数据
  latestTips: Record<string, any>
  // 加载状态
  loading: {
    latestTips: boolean
  }
  // 错误信息
  errors: {
    latestTips: string | null
  }
}

export const useLatestTipsStore = defineStore('latestTips', {
  state: (): LatestTipsState => ({
    latestTips: {},
    loading: {
      latestTips: false
    },
    errors: {
      latestTips: null
    }
  }),

  getters: {
    // 获取指定股票的最新提示数据
    getLatestTips: (state) => (symbol: string): any => {
      return state.latestTips[symbol] || null
    }
  },

  actions: {
    /**
     * 获取最新提示数据
     */
    async fetchLatestTips(symbol: string, market: 'SH' | 'SZ' = 'SZ') {
      this.loading.latestTips = true
      this.errors.latestTips = null

      try {
        // 使用marketApi获取最新提示数据
        console.log('API 调用开始:', { symbol, market })
        const response = await marketApi.getLatestTips(symbol, market)
        console.log('API 响应原始数据:', response)
        
        // 处理响应数据
        let content = '';
        
        // 检查不同的响应结构（专门针对LatestTips响应）
        if (response.data) {
          // 处理 { data: ... } 格式
          if (response.data.items && response.data.items.length > 0) {
            content = response.data.items[0].content || '';
          } else if (response.data.content) {
            content = response.data.content;
          } else if (typeof response.data === 'string') {
            content = response.data;
          } else {
            content = JSON.stringify(response.data);
          }
        } else if (response.items && response.items.length > 0) {
          content = response.items[0].content || '';
        } else if (Array.isArray(response) && response.length > 0) {
          // 如果响应本身就是数组
          const firstItem = response[0];
          if (firstItem && firstItem.content) {
            content = firstItem.content;
          }
        } else if (response.content) {
          // 如果响应直接包含content字段
          content = response.content;
        } else if (typeof response === 'string') {
          content = response;
        } else {
          content = JSON.stringify(response);
        }
        
        // 清理内容中的特殊字符
        if (content) {
          // 移除内容中的特殊字符和乱码
          content = content.replace(/[^\x20-\x7E\xA0-\u07FF\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\s\r\n\t]/g, '');
          // 替换全角字符为空格或标准字符
          content = content.replace(/[\u3000]/g, ' '); // 全角空格替换为普通空格
          content = content.replace(/[\uFF01-\uFF5E]/g, function(match) {
            return String.fromCharCode(match.charCodeAt(0) - 0xFEE0);
          });
        }
        
        // 解析清理后的内容
        console.log('开始解析内容:', content)
        const parsedData = parseLatestTips({ content });
        console.log('解析后的数据:', parsedData)
        
        this.latestTips[symbol] = parsedData;
        console.log('数据已保存到 store:', this.latestTips[symbol])
        
        // 清除错误
        this.errors.latestTips = null
        return parsedData
      } catch (error: any) {
        // 检查是否是取消的请求，如果是则不显示错误
        if (error?.code === 'ERR_CANCELED' || (error?.message && error.message.includes('canceled'))) {
          // 请求被取消是正常行为，不显示错误
          console.debug('Request canceled (normal behavior):', error.message)
          // 不设置错误状态，直接返回
          return null
        }
        
        const errorMessage = error?.message || '获取最新提示失败'
        this.errors.latestTips = errorMessage
        throw error
      } finally {
        this.loading.latestTips = false
      }
    },

    // 缓存管理
    invalidateSymbol(symbol: string) {
      delete this.latestTips[symbol]
    },

    clearAll() {
      this.latestTips = {}
      this.errors = {
        latestTips: null
      }
    }
  }
})