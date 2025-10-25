import type {Router} from 'vue-router'
import {useI18nStore} from '@/stores'

// 引入WebSocket服务
import { marketWebSocketService } from '@/modules/market/websocketService'
import { batchQuotesWsService } from '@/modules/market/batchQuotesWsService'
import { cbWebSocketService } from '@/modules/cb/cbWebsocketService'
import { cbBatchQuotesWsService } from '@/modules/cb/cbBatchQuotesWsService'

// 路由到菜单组的映射
const routeToMenuGroupMap: Record<string, string> = {
  // 数据服务层
  '/market': 'data_service',
  '/cb': 'data_service',
  '/etf': 'data_service',
  '/toolbox': 'data_service',
  '/model': 'data_service',
  '/system': 'data_service',
  
  // 因子计算层
  '/factor-database': 'factor_calculation',
  '/factor-quality': 'factor_calculation',
  '/risk': 'factor_calculation',
  '/performance': 'factor_calculation',
  
  // 智能分析层
  '/ml-discovery': 'intelligent_analysis',
  '/factor-selection': 'intelligent_analysis',
  '/adaptive-model': 'intelligent_analysis',
  '/intelligent-discovery': 'intelligent_analysis',
  
  // 策略执行层
  '/strategy': 'strategy_execution',
  '/factor-signal': 'strategy_execution',
  '/factor-portfolio-strategy': 'strategy_execution',
  '/multi-factor-optimizer': 'strategy_execution',
  
  // 风险管理层
  '/factor-correlation': 'risk_management',
  '/performance-attribution': 'risk_management',
  '/factor-risk-parity': 'risk_management',
  '/cross-market-arbitrage': 'risk_management',
  
  // 系统支撑层
  '/monitor/gpu': 'system_support',
  '/streaming': 'system_support',
  '/multi-market': 'system_support',
  '/errors': 'system_support',
  '/factor-microstructure': 'system_support',
  '/factor-time-series-forecast': 'system_support'
}

// 菜单组到WebSocket服务的映射
const menuGroupToWebSocketsMap: Record<string, Array<{ disconnect: () => void }>> = {
  data_service: [marketWebSocketService, batchQuotesWsService, cbWebSocketService, cbBatchQuotesWsService],
  factor_calculation: [],
  intelligent_analysis: [],
  strategy_execution: [],
  risk_management: [],
  system_support: []
}

// 当前活动的菜单组
let currentMenuGroup: string | null = null

// 断开指定菜单组的WebSocket连接
function disconnectMenuGroupWebSockets(menuGroup: string) {
  const websockets = menuGroupToWebSocketsMap[menuGroup] || []
  websockets.forEach(ws => {
    try {
      ws.disconnect()
      console.log(`Disconnected WebSocket for menu group: ${menuGroup}`)
    } catch (error) {
      console.error(`Error disconnecting WebSocket for menu group: ${menuGroup}`, error)
    }
  })
}

// Route to i18n resource mapping
const routeToI18nMap: Record<string, string> = {
  '/': 'home',
  '/market': 'market',
  '/factors': 'factors',
  '/table-demo': 'table',
  '/strategy': 'strategy',
  '/strategy/list': 'strategy',
  '/strategy/detail': 'strategy',
  '/backtest': 'backtest',
  '/backtest/config': 'backtest',
  '/backtest/results': 'backtest',
  '/portfolio': 'portfolio',
  '/portfolio/optimization': 'portfolio',
  '/monitor': 'monitor',
  '/monitor/gpu': 'monitor',
  '/toolbox': 'toolbox',
  '/docs': 'docs',
  '/settings': 'settings'
}

export function setupI18nGuards(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    const i18nStore = useI18nStore()

    // 获取目标路由所属的菜单组
    const targetMenuGroup = routeToMenuGroupMap[to.path]
    
    // 如果菜单组发生变化，断开之前菜单组的WebSocket连接
    if (targetMenuGroup && currentMenuGroup && targetMenuGroup !== currentMenuGroup) {
      console.log(`Switching from menu group '${currentMenuGroup}' to '${targetMenuGroup}', disconnecting WebSockets`)
      disconnectMenuGroupWebSockets(currentMenuGroup)
    }
    
    // 更新当前菜单组
    currentMenuGroup = targetMenuGroup || null

    // Get route name for i18n resource
    const routeName = routeToI18nMap[to.path] || to.name as string

    if (routeName) {
      try {
        // Load route-specific i18n messages
        await i18nStore.loadRouteMessagesForRoute(routeName)
      } catch (error) {

      }
    }

    next()
  })
}

// Preload common routes for better performance
export async function preloadCommonRoutes() {
  const i18nStore = useI18nStore()
  const commonRoutes = ['home', 'market', 'strategy', 'backtest', 'table']

  try {
    await i18nStore.preloadRoutes(commonRoutes)
  } catch (error) {
  }
}