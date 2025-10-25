import { cbBatchQuotesWsService, type CbBatchQuotesWsCallbacks } from './cbBatchQuotesWsService'
import type { ConvertibleBondQuote } from './types/cbTypes'
import { CbApiService } from './cbApiService'

/**
 * 可转债批量行情WebSocket API服务
 */
export const cbBatchQuotesWsApi = {
  /**
   * 订阅多个可转债报价数据
   * WebSocket: /api/cb/ws/quotes
   * 功能: 实时获取多个可转债的报价数据
   * 参数: symbols
   * 返回: 可转债报价数据映射
   */
  subscribeQuotes(symbols: string[], callbacks: CbBatchQuotesWsCallbacks) {
    console.log(`Attempting to subscribe to quotes for symbols: ${symbols.join(',')}`)
    
    // 先取消之前的订阅
    this.unsubscribeQuotes()
    
    // 设置回调函数
    cbBatchQuotesWsService.setCallbacks(callbacks)
    
    // 连接到WebSocket服务器
    cbBatchQuotesWsService.connect(symbols)
    
    return cbBatchQuotesWsService
  },
  
  /**
   * 取消订阅可转债报价数据
   */
  unsubscribeQuotes() {
    console.log('Unsubscribing from previous quotes subscription')
    cbBatchQuotesWsService.disconnect()
  },
  
  /**
   * 获取多个可转债报价数据（兼容原有API接口）
   */
  getQuotes(symbols: string[]): Promise<{ data: Record<string, ConvertibleBondQuote> }> {
    // 如果已回退到HTTP，则使用HTTP请求
    if (cbBatchQuotesWsService.isFallbackToHttp()) {
      console.log('Using HTTP fallback for quotes data')
      return CbApiService.quote.getBatchQuote(symbols).then(response => {
        if (response.success && response.data) {
          // 将数组转换为映射
          const quotesMap: Record<string, ConvertibleBondQuote> = {}
          response.data.forEach(quote => {
            quotesMap[quote.symbol] = quote
          })
          return { data: quotesMap }
        } else {
          throw new Error(response.message || '获取数据失败')
        }
      })
    }
    
    return new Promise((resolve, reject) => {
      const callbacks: CbBatchQuotesWsCallbacks = {
        onQuotesUpdate: (quotes: Record<string, ConvertibleBondQuote>) => {
          resolve({ data: quotes })
        },
        onError: (error: Error) => {
          // 如果是回退错误，则尝试使用HTTP
          if (error.message.includes('回退到HTTP')) {
            console.log('WebSocket failed, falling back to HTTP')
            CbApiService.quote.getBatchQuote(symbols).then(response => {
              if (response.success && response.data) {
                // 将数组转换为映射
                const quotesMap: Record<string, ConvertibleBondQuote> = {}
                response.data.forEach(quote => {
                  quotesMap[quote.symbol] = quote
                })
                resolve({ data: quotesMap })
              } else {
                reject(new Error(response.message || '获取数据失败'))
              }
            }).catch(httpError => {
              reject(httpError)
            })
          } else {
            reject(error)
          }
        }
      }
      
      try {
        this.subscribeQuotes(symbols, callbacks)
      } catch (error) {
        reject(error)
      }
    })
  }
}