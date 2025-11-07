/**
 * 核心模块统一导出入口
 * 提供解耦的基础设施
 */

// 服务注册表
export { serviceRegistry, type ServiceRegistry } from './services/ServiceRegistry'
export type { ServiceIdentifier, ServiceFactory } from './services/ServiceRegistry'

// 模块注册表
export { moduleRegistry, type ModuleRegistry, MODULE_KEYS } from './modules/ModuleRegistry'
export type { ModuleFactory } from './modules/ModuleRegistry'

// 事件总线
export { eventBus, type EventBus } from './events/EventBus'

// 服务接口
export type { IWebSocketService } from './interfaces/IWebSocketService'
export type { IApiService } from './interfaces/IApiService'

// 服务标识符
export { SERVICE_KEYS } from './constants/ServiceKeys'

// API服务注册表
export { registerApiService, getApiService, API_SERVICE_KEYS } from './services/ApiServiceRegistry'

// 共享类型
export * from './types/shared'
export * from './types'

// 服务初始化器
export { 
  initializeWebSocketServices, 
  initializeApiServices, 
  initializeStoreServices,
  initializeRealtimeServices,
  initializeQuoteApiServices,
  initializeWsApiServices,
  initializeCbApiService,
  initializeBatchQuotesWsApiServices,
  getWebSocketServicesForMenuGroup 
} from './services/ServiceInitializer'

// Store服务接口
export type { IStockListStore, IBarStore } from './interfaces/IStoreService'

// Realtime服务接口
export type { 
  IRealtimeBarsWsService, 
  IEtfRealtimeBarsWsService,
  ICbRealtimeBarsWsService,
  RealtimeBarsWsCallbacks 
} from './interfaces/IRealtimeBarsWsService'

// Quote API服务接口
export type { IEtfQuoteApiService, ICbQuoteApiService, IStockQuoteApiService } from './interfaces/IQuoteApiService'

// WebSocket API服务接口
export type { IMarketWsApiService, IEtfWsApiService, ICbWsApiService, WebSocketCallbacks } from './interfaces/IWsApiService'

// CB API服务接口
export type { ICbApiService } from './interfaces/ICbApiService'

// 批量报价WebSocket API服务接口
export type { IBatchQuotesWsApi, ICbBatchQuotesWsApi, IEtfBatchQuotesWsApi, BatchQuotesWsCallbacks } from './interfaces/IBatchQuotesWsApi'

