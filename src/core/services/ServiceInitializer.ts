/**
 * 服务初始化器
 * 负责注册所有服务到服务注册表，实现依赖注入
 */

import { serviceRegistry, SERVICE_KEYS } from '../index'
import { registerApiService, API_SERVICE_KEYS } from './ApiServiceRegistry'
import { StockListStoreAdapter, BarStoreAdapter } from './StoreServiceAdapter'
import { EtfQuoteApiServiceAdapter, CbQuoteApiServiceAdapter, StockQuoteApiServiceAdapter } from './QuoteApiServiceAdapter'
import { EtfApiServiceAdapter } from './EtfApiServiceAdapter'
import type { IWebSocketService } from '../interfaces/IWebSocketService'
import type { IRealtimeBarsWsService, IEtfRealtimeBarsWsService, ICbRealtimeBarsWsService } from '../interfaces/IRealtimeBarsWsService'
import type { IMarketWsApiService, IEtfWsApiService, ICbWsApiService } from '../interfaces/IWsApiService'
import type { ICbApiService } from '../interfaces/ICbApiService'
import type { IBatchQuotesWsApi, ICbBatchQuotesWsApi, IEtfBatchQuotesWsApi } from '../interfaces/IBatchQuotesWsApi'

/**
 * 初始化WebSocket服务
 * 使用工厂函数延迟加载，避免循环依赖
 */
export async function initializeWebSocketServices(): Promise<void> {
  // 预加载所有服务实例，避免后续异步加载
  const [marketModule, batchModule, cbModule, cbBatchModule] = await Promise.all([
    import('@/modules/market/websocketService').catch(() => null),
    import('@/modules/market/batchQuotesWsService').catch(() => null),
    import('@/modules/cb/cbWebsocketService').catch(() => null),
    import('@/modules/cb/cbBatchQuotesWsService').catch(() => null)
  ])

  // 注册服务实例
  if (marketModule?.marketWebSocketService) {
    serviceRegistry.register(SERVICE_KEYS.MARKET_WEBSOCKET, marketModule.marketWebSocketService)
  }

  if (batchModule?.batchQuotesWsService) {
    serviceRegistry.register(SERVICE_KEYS.BATCH_QUOTES_WEBSOCKET, batchModule.batchQuotesWsService)
  }

  if (cbModule?.cbWebSocketService) {
    serviceRegistry.register(SERVICE_KEYS.CB_WEBSOCKET, cbModule.cbWebSocketService)
  }

  if (cbBatchModule?.cbBatchQuotesWsService) {
    serviceRegistry.register(SERVICE_KEYS.CB_BATCH_QUOTES_WEBSOCKET, cbBatchModule.cbBatchQuotesWsService)
  }
}

/**
 * 初始化API服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeApiServices(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [marketApiModule, gpuApiModule] = await Promise.all([
    import('@/modules/market/marketApiService').catch(() => null),
    import('@/modules/gpu/gpuMonitorApiService').catch(() => null)
  ])

  // 注册API服务
  if (marketApiModule?.MarketApiService) {
    registerApiService(API_SERVICE_KEYS.MARKET, marketApiModule.MarketApiService as any)
  }

  if (gpuApiModule?.GpuMonitorApiService) {
    registerApiService(API_SERVICE_KEYS.GPU, gpuApiModule.GpuMonitorApiService as any)
  }

  // 注册ETF API服务
  const [etfApiModule] = await Promise.all([
    import('@/modules/etf/etfApiService').catch(() => null)
  ])

  if (etfApiModule?.EtfInfoApiService) {
    const adapter = new EtfApiServiceAdapter(etfApiModule.EtfInfoApiService, etfApiModule)
    registerApiService(API_SERVICE_KEYS.ETF, adapter)
  }
}

/**
 * 初始化Store服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeStoreServices(): Promise<void> {
  // 动态导入Store，避免循环依赖
  const [stockListStoreModule, barStoreModule] = await Promise.all([
    import('@/modules/market/stockListStore').catch(() => null),
    import('@/modules/market/barStore').catch(() => null)
  ])

  // 注册Store服务适配器
  if (stockListStoreModule?.useStockListStore) {
    const store = stockListStoreModule.useStockListStore()
    const adapter = new StockListStoreAdapter(store)
    serviceRegistry.register(SERVICE_KEYS.STOCK_LIST_STORE, adapter)
  }

  if (barStoreModule?.useBarStore) {
    const store = barStoreModule.useBarStore()
    const adapter = new BarStoreAdapter(store)
    serviceRegistry.register(SERVICE_KEYS.BAR_STORE, adapter)
  }
}

/**
 * 初始化Realtime服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeRealtimeServices(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [realtimeBarsModule, etfRealtimeBarsModule, cbRealtimeBarsModule] = await Promise.all([
    import('@/modules/market/realtimeBarsWsService').catch(() => null),
    import('@/modules/etf/etfRealtimeBarsWsService').catch(() => null),
    import('@/modules/cb/cbRealtimeBarsWsService').catch(() => null)
  ])

  // 注册Market Realtime服务
  if (realtimeBarsModule?.realtimeBarsWsService) {
    serviceRegistry.register(SERVICE_KEYS.REALTIME_BARS_WS, realtimeBarsModule.realtimeBarsWsService as IRealtimeBarsWsService)
  }

  // 注册ETF Realtime服务
  if (etfRealtimeBarsModule?.etfRealtimeBarsWsService) {
    serviceRegistry.register(SERVICE_KEYS.ETF_REALTIME_BARS_WS, etfRealtimeBarsModule.etfRealtimeBarsWsService as IEtfRealtimeBarsWsService)
  }

  // 注册CB Realtime服务
  if (cbRealtimeBarsModule?.cbRealtimeBarsWsService) {
    serviceRegistry.register(SERVICE_KEYS.CB_REALTIME_BARS_WS, cbRealtimeBarsModule.cbRealtimeBarsWsService as ICbRealtimeBarsWsService)
  }
}

/**
 * 初始化Quote API服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeQuoteApiServices(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [etfApiModule, cbApiModule, quoteStoreModule, stockListStoreModule] = await Promise.all([
    import('@/modules/etf/etfApiService').catch(() => null),
    import('@/modules/cb/cbApiService').catch(() => null),
    import('@/modules/market/quoteStore').catch(() => null),
    import('@/modules/market/stockListStore').catch(() => null)
  ])

  // 注册ETF报价API服务适配器
  if (etfApiModule?.fetchEtfQuote) {
    const adapter = new EtfQuoteApiServiceAdapter({ fetchEtfQuote: etfApiModule.fetchEtfQuote })
    serviceRegistry.register(SERVICE_KEYS.ETF_QUOTE_API, adapter)
  }

  // 注册CB报价API服务适配器
  if (cbApiModule?.CbApiService) {
    const adapter = new CbQuoteApiServiceAdapter(cbApiModule.CbApiService)
    serviceRegistry.register(SERVICE_KEYS.CB_QUOTE_API, adapter)
  }

  // 注册股票报价API服务适配器
  if (quoteStoreModule?.useQuoteStore && stockListStoreModule?.useStockListStore) {
    const quoteStore = quoteStoreModule.useQuoteStore()
    const stockListStore = stockListStoreModule.useStockListStore()
    const adapter = new StockQuoteApiServiceAdapter(quoteStore, stockListStore)
    serviceRegistry.register(SERVICE_KEYS.STOCK_QUOTE_API, adapter)
  }
}

/**
 * 初始化WebSocket API服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeWsApiServices(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [marketWsApiModule, etfWsApiModule, cbWsApiModule] = await Promise.all([
    import('@/modules/market/marketWsApi').catch(() => null),
    import('@/modules/etf/etfWsApi').catch(() => null),
    import('@/modules/cb/cbWsApi').catch(() => null)
  ])

  // 注册Market WebSocket API服务
  if (marketWsApiModule?.marketWsApi) {
    serviceRegistry.register(SERVICE_KEYS.MARKET_WS_API, marketWsApiModule.marketWsApi as IMarketWsApiService)
  }

  // 注册ETF WebSocket API服务
  if (etfWsApiModule?.etfWsApi) {
    serviceRegistry.register(SERVICE_KEYS.ETF_WS_API, etfWsApiModule.etfWsApi as IEtfWsApiService)
  }

  // 注册CB WebSocket API服务
  if (cbWsApiModule?.cbWsApi) {
    serviceRegistry.register(SERVICE_KEYS.CB_WS_API, cbWsApiModule.cbWsApi as ICbWsApiService)
  }
}

/**
 * 初始化CB API服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeCbApiService(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [cbApiModule] = await Promise.all([
    import('@/modules/cb/cbApiService').catch(() => null)
  ])

  // 注册CB API服务
  if (cbApiModule?.CbApiService) {
    serviceRegistry.register(SERVICE_KEYS.CB_API, cbApiModule.CbApiService as ICbApiService)
  }
}

/**
 * 初始化批量报价WebSocket API服务
 * 使用依赖注入避免模块间直接依赖
 */
export async function initializeBatchQuotesWsApiServices(): Promise<void> {
  // 动态导入服务，避免循环依赖
  const [batchQuotesWsApiModule, cbBatchQuotesWsApiModule, etfBatchQuotesWsApiModule] = await Promise.all([
    import('@/modules/market/batchQuotesWsApi').catch(() => null),
    import('@/modules/cb/cbBatchQuotesWsApi').catch(() => null),
    import('@/modules/etf/etfBatchQuotesWsApi').catch(() => null)
  ])

  // 注册Market批量报价WebSocket API服务
  if (batchQuotesWsApiModule?.batchQuotesWsApi) {
    serviceRegistry.register(SERVICE_KEYS.BATCH_QUOTES_WS_API, batchQuotesWsApiModule.batchQuotesWsApi as IBatchQuotesWsApi)
  }

  // 注册CB批量报价WebSocket API服务
  if (cbBatchQuotesWsApiModule?.cbBatchQuotesWsApi) {
    serviceRegistry.register(SERVICE_KEYS.CB_BATCH_QUOTES_WS_API, cbBatchQuotesWsApiModule.cbBatchQuotesWsApi as ICbBatchQuotesWsApi)
  }

  // 注册ETF批量报价WebSocket API服务
  if (etfBatchQuotesWsApiModule?.etfBatchQuotesWsApi) {
    serviceRegistry.register(SERVICE_KEYS.ETF_BATCH_QUOTES_WS_API, etfBatchQuotesWsApiModule.etfBatchQuotesWsApi as IEtfBatchQuotesWsApi)
  }
}

/**
 * 获取WebSocket服务列表（用于路由守卫）
 * 通过依赖注入获取，而不是直接导入
 */
export async function getWebSocketServicesForMenuGroup(menuGroup: string): Promise<IWebSocketService[]> {
  const services: IWebSocketService[] = []

  switch (menuGroup) {
    case 'data_service': {
      // 动态导入服务，避免循环依赖
      const [marketModule, batchModule, cbModule, cbBatchModule] = await Promise.all([
        import('@/modules/market/websocketService').catch(() => null),
        import('@/modules/market/batchQuotesWsService').catch(() => null),
        import('@/modules/cb/cbWebsocketService').catch(() => null),
        import('@/modules/cb/cbBatchQuotesWsService').catch(() => null)
      ])

      if (marketModule?.marketWebSocketService) {
        services.push(marketModule.marketWebSocketService as IWebSocketService)
      }
      if (batchModule?.batchQuotesWsService) {
        services.push(batchModule.batchQuotesWsService as IWebSocketService)
      }
      if (cbModule?.cbWebSocketService) {
        services.push(cbModule.cbWebSocketService as IWebSocketService)
      }
      if (cbBatchModule?.cbBatchQuotesWsService) {
        services.push(cbBatchModule.cbBatchQuotesWsService as IWebSocketService)
      }
      break
    }
    
    // 其他菜单组的服务可以在这里添加
    default:
      break
  }

  return services
}
