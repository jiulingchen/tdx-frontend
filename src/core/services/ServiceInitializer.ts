/**
 * 服务初始化器
 * 负责注册所有服务到服务注册表，实现依赖注入
 */

import { serviceRegistry, SERVICE_KEYS } from '../index'
import type { IWebSocketService } from '../interfaces/IWebSocketService'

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

