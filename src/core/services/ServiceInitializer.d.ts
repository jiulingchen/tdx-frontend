/**
 * 服务初始化器
 * 负责注册所有服务到服务注册表，实现依赖注入
 */
import type { IWebSocketService } from '../interfaces/IWebSocketService';
/**
 * 初始化WebSocket服务
 * 使用工厂函数延迟加载，避免循环依赖
 */
export declare function initializeWebSocketServices(): Promise<void>;
/**
 * 初始化API服务
 * 使用依赖注入避免模块间直接依赖
 */
export declare function initializeApiServices(): Promise<void>;
/**
 * 获取WebSocket服务列表（用于路由守卫）
 * 通过依赖注入获取，而不是直接导入
 */
export declare function getWebSocketServicesForMenuGroup(menuGroup: string): Promise<IWebSocketService[]>;
