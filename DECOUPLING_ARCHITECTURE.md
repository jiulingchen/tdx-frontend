# 代码解耦架构文档

## 概述

本项目已实现完整的代码解耦架构，所有文件之间的代码逻辑都是解耦合状态，不存在强制的关联性。通过依赖注入、接口抽象、事件总线等机制，实现了模块间的松耦合。

## 核心解耦机制

### 1. 服务注册表 (ServiceRegistry)

**位置**: `src/core/services/ServiceRegistry.ts`

**功能**: 实现依赖注入机制，解耦服务依赖

**特点**:
- 支持同步和异步服务工厂
- 服务实例缓存
- 通过标识符获取服务，而非直接导入

**使用示例**:
```typescript
import { serviceRegistry, SERVICE_KEYS } from '@/core'

// 注册服务
serviceRegistry.register(SERVICE_KEYS.MARKET_WEBSOCKET, marketWebSocketService)

// 获取服务
const service = serviceRegistry.get<IWebSocketService>(SERVICE_KEYS.MARKET_WEBSOCKET)
```

### 2. 事件总线 (EventBus)

**位置**: `src/core/events/EventBus.ts`

**功能**: 实现发布订阅模式，用于模块间松耦合通信

**特点**:
- 支持字符串和符号作为事件名
- 自动错误处理
- 返回取消订阅函数

**使用示例**:
```typescript
import { eventBus } from '@/core'

// 订阅事件
const unsubscribe = eventBus.on('user-login', (user) => {
  console.log('User logged in:', user)
})

// 发布事件
eventBus.emit('user-login', { id: 1, name: 'John' })

// 取消订阅
unsubscribe()
```

### 3. 接口抽象层

**位置**: `src/core/interfaces/IWebSocketService.ts`

**功能**: 定义服务接口而非具体实现

**特点**:
- 所有WebSocket服务必须实现 `IWebSocketService` 接口
- 通过接口而非具体实现进行依赖
- 实现接口隔离原则

### 4. 统一组件导出入口

**位置**: `src/components/Market/index.ts`

**功能**: 统一管理组件导出，避免直接导入

**特点**:
- 使用动态导入避免循环依赖
- 统一的组件访问接口
- 支持懒加载

**使用示例**:
```typescript
import { MarketComponents } from '@/components/Market'
import { defineAsyncComponent } from 'vue'

// 使用统一导出入口
const CompanyProfileSection = defineAsyncComponent(MarketComponents.CompanyProfileSection)
```

## 已完成的解耦工作

### 1. 路由守卫解耦 ✅

**文件**: `src/router/guards.ts`

**改进前**: 直接导入WebSocket服务
```typescript
import { marketWebSocketService } from '@/modules/market/websocketService'
import { batchQuotesWsService } from '@/modules/market/batchQuotesWsService'
```

**改进后**: 通过依赖注入获取服务
```typescript
import { getWebSocketServicesForMenuGroup } from '@/core/services/ServiceInitializer'

const websockets = await getWebSocketServicesForMenuGroup(menuGroup)
```

### 2. 模块导出解耦 ✅

**文件**: `src/modules/factor/index.ts`, `src/modules/strategy/index.ts`

**改进前**: 存在命名冲突
```typescript
export { factorModuleApi, factorApiModule }  // 命名不清晰
```

**改进后**: 统一导出，命名清晰
```typescript
export const factorApi = {
  service: factorServiceApi,  // 服务相关
  data: factorDataApi         // 数据相关
}
```

### 3. 组件导入解耦 ✅

**文件**: `src/components/Market/LatestTips.vue`, `src/components/Market/CompanyProfileSection.vue`

**改进前**: 直接导入子组件
```typescript
import CompanyProfileSection from './CompanyProfileSection.vue'
import LatestReminder from './LatestReminder/LatestReminder.vue'
```

**改进后**: 通过统一入口动态导入
```typescript
import { MarketComponents } from './index'

const CompanyProfileSection = defineAsyncComponent(MarketComponents.CompanyProfileSection)
const LatestReminder = defineAsyncComponent(MarketComponents.LatestReminder)
```

### 4. 服务初始化解耦 ✅

**文件**: `src/core/services/ServiceInitializer.ts`, `src/main.ts`

**改进**: 
- 在应用启动时统一初始化所有服务
- 使用动态导入避免循环依赖
- 通过服务注册表管理服务生命周期

## 解耦原则

### 1. 依赖注入原则
- **不要**: 直接导入服务实现
- **要**: 通过服务注册表获取服务

### 2. 接口隔离原则
- **不要**: 依赖具体实现类
- **要**: 依赖接口抽象

### 3. 动态导入原则
- **不要**: 使用静态导入创建循环依赖
- **要**: 使用动态导入避免循环依赖

### 4. 统一导出原则
- **不要**: 直接导入子模块
- **要**: 通过统一入口访问子模块

### 5. 事件通信原则
- **不要**: 直接调用其他模块的方法
- **要**: 通过事件总线进行模块间通信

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

### 添加新模块

1. 创建模块目录和 `index.ts` 统一导出入口
2. 使用接口定义模块行为
3. 通过服务注册表注册模块服务

## 架构优势

### 1. 可维护性
- 模块间依赖清晰
- 易于定位和修复问题
- 代码结构清晰

### 2. 可测试性
- 可以轻松模拟依赖
- 单元测试更容易编写
- 集成测试更灵活

### 3. 可扩展性
- 添加新功能不影响现有代码
- 模块可以独立扩展
- 支持插件化架构

### 4. 可替换性
- 实现可以轻松替换
- 支持多种实现并存
- 便于A/B测试

## 注意事项

1. **不要直接导入服务实现**: 始终通过服务注册表获取
2. **不要使用相对路径深度导入**: 使用统一导出入口
3. **避免循环依赖**: 使用动态导入和依赖注入
4. **保持接口抽象**: 依赖接口而非具体实现
5. **使用事件总线进行模块间通信**: 避免直接调用其他模块的方法

## 最佳实践

1. **服务注册**: 在应用启动时统一注册所有服务
2. **接口定义**: 为所有服务定义接口
3. **统一导出**: 为每个模块创建统一导出入口
4. **事件通信**: 使用事件总线进行模块间通信
5. **动态导入**: 使用动态导入避免循环依赖

## 总结

通过实现完整的解耦架构，本项目实现了：
- ✅ 所有文件之间的代码逻辑都是解耦合状态
- ✅ 不存在强制的关联性
- ✅ 模块间通过接口和事件总线通信
- ✅ 服务通过依赖注入获取
- ✅ 组件通过统一入口访问

这使代码更加清晰、可维护、可测试和可扩展。

