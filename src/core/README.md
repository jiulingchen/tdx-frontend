# 核心解耦架构说明

## 概述

本项目已实现完整的解耦架构，所有文件之间的代码逻辑都是解耦合状态，不存在强制的关联性。

## 核心架构组件

### 1. 服务注册表 (ServiceRegistry)

**位置**: `src/core/services/ServiceRegistry.ts`

**功能**: 实现依赖注入机制，解耦服务依赖

**使用方式**:
```typescript
import { serviceRegistry, SERVICE_KEYS } from '@/core'

// 注册服务实例
serviceRegistry.register(SERVICE_KEYS.MARKET_WEBSOCKET, marketWebSocketService)

// 获取服务实例
const service = serviceRegistry.get<IWebSocketService>(SERVICE_KEYS.MARKET_WEBSOCKET)
```

### 2. 事件总线 (EventBus)

**位置**: `src/core/events/EventBus.ts`

**功能**: 实现发布订阅模式，用于模块间松耦合通信

**使用方式**:
```typescript
import { eventBus } from '@/core'

// 订阅事件
eventBus.on('user-login', (user) => {
  console.log('User logged in:', user)
})

// 发布事件
eventBus.emit('user-login', { id: 1, name: 'John' })

// 取消订阅
const unsubscribe = eventBus.on('event', handler)
unsubscribe()
```

### 3. 接口抽象层 (IWebSocketService)

**位置**: `src/core/interfaces/IWebSocketService.ts`

**功能**: 定义服务接口而非具体实现，实现接口隔离原则

**特点**:
- 所有WebSocket服务必须实现 `IWebSocketService` 接口
- 通过接口而非具体实现进行依赖，实现解耦

### 4. 服务初始化器 (ServiceInitializer)

**位置**: `src/core/services/ServiceInitializer.ts`

**功能**: 统一管理服务注册，避免循环依赖

**特点**:
- 使用动态导入避免循环依赖
- 在应用启动时统一初始化所有服务

## 解耦实现示例

### 路由守卫解耦

**之前**: 直接导入WebSocket服务
```typescript
import { marketWebSocketService } from '@/modules/market/websocketService'
import { batchQuotesWsService } from '@/modules/market/batchQuotesWsService'
```

**现在**: 通过依赖注入获取服务
```typescript
import { getWebSocketServicesForMenuGroup } from '@/core/services/ServiceInitializer'

const websockets = await getWebSocketServicesForMenuGroup(menuGroup)
```

### 模块导出解耦

**之前**: 存在命名冲突
```typescript
// factor/index.ts
export { factorModuleApi, factorApiModule }  // 命名不清晰
```

**现在**: 统一导出，命名清晰
```typescript
// factor/index.ts
export const factorApi = {
  service: factorServiceApi,  // 服务相关
  data: factorDataApi         // 数据相关
}
```

### 组件导入解耦

**之前**: 直接导入子组件
```typescript
import CompanyProfileSection from './CompanyProfileSection.vue'
import LatestReminder from './LatestReminder/LatestReminder.vue'
```

**现在**: 通过统一入口动态导入
```typescript
import { MarketComponents } from '@/components/Market'

const CompanyProfileSection = defineAsyncComponent(
  MarketComponents.CompanyProfileSection
)
```

## 解耦原则

1. **依赖注入**: 通过服务注册表获取依赖，而不是直接导入
2. **接口隔离**: 依赖接口而非具体实现
3. **动态导入**: 使用动态导入避免循环依赖
4. **统一导出**: 通过统一入口导出，避免直接导入子模块
5. **事件通信**: 模块间通过事件总线进行松耦合通信

## 使用指南

### 添加新服务

1. 在 `src/core/constants/ServiceKeys.ts` 中添加服务标识符
2. 在 `src/core/services/ServiceInitializer.ts` 中注册服务
3. 通过 `serviceRegistry.get()` 获取服务

### 添加新事件

1. 在模块中导入 `eventBus`
2. 使用 `eventBus.on()` 订阅事件
3. 使用 `eventBus.emit()` 发布事件

### 添加新组件

1. 在对应的 `index.ts` 中添加组件导出
2. 使用动态导入避免强耦合
3. 通过统一入口访问组件

## 注意事项

1. **不要直接导入服务实现**: 始终通过服务注册表获取
2. **不要使用相对路径深度导入**: 使用统一导出入口
3. **避免循环依赖**: 使用动态导入和依赖注入
4. **保持接口抽象**: 依赖接口而非具体实现

