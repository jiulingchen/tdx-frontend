import type { Router } from 'vue-router'
import { useI18nStore } from '@/stores'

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
  router.beforeEach(async (to, from, next) => {
    const i18nStore = useI18nStore()
    
    // Get route name for i18n resource
    const routeName = routeToI18nMap[to.path] || to.name as string
    
    if (routeName) {
      try {
        // Load route-specific i18n messages
        await i18nStore.loadRouteMessagesForRoute(routeName)
        // console.log(`✅ Loaded i18n messages for route: ${routeName}`)
      } catch (error) {
        // console.warn(`⚠️ Failed to load i18n messages for route: ${routeName}`, error)
        // Continue navigation even if i18n loading fails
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
    // console.log('✅ Preloaded common route i18n messages')
  } catch (error) {
    // console.warn('⚠️ Failed to preload common routes:', error)
  }
}