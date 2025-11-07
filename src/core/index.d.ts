/**
 * 核心模块统一导出入口
 * 提供解耦的基础设施
 */
export { serviceRegistry, type ServiceRegistry } from './services/ServiceRegistry';
export type { ServiceIdentifier, ServiceFactory } from './services/ServiceRegistry';
export { moduleRegistry, type ModuleRegistry, MODULE_KEYS } from './modules/ModuleRegistry';
export type { ModuleFactory } from './modules/ModuleRegistry';
export { eventBus, type EventBus } from './events/EventBus';
export type { IWebSocketService } from './interfaces/IWebSocketService';
export type { IApiService } from './interfaces/IApiService';
export { SERVICE_KEYS } from './constants/ServiceKeys';
export { registerApiService, getApiService, API_SERVICE_KEYS } from './services/ApiServiceRegistry';
export * from './types/shared';
export * from './types';
export { initializeWebSocketServices, initializeApiServices, getWebSocketServicesForMenuGroup } from './services/ServiceInitializer';
