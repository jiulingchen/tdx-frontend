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
export { WebSocketStatus } from './interfaces/IWebSocketService'

// 服务标识符
export { SERVICE_KEYS } from './constants/ServiceKeys'

