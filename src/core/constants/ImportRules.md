# 导入规则指南

## 解耦导入规则

为确保代码完全解耦，请遵循以下导入规则：

### ✅ 允许的导入

1. **核心基础设施**
   ```typescript
   import { serviceRegistry, eventBus, MODULE_KEYS } from '@/core'
   ```

2. **模块统一导出入口**
   ```typescript
   import { factorApi } from '@/modules/factor'
   import { strategyApi } from '@/modules/strategy'
   ```

3. **组件统一导出入口**
   ```typescript
   import { MarketComponents } from '@/components/Market'
   ```

4. **类型定义**
   ```typescript
   import type { Props } from '@/modules/market/companyProfile'
   ```

5. **工具函数的统一导出**
   ```typescript
   import { debounce } from '@/utils/asyncParser'  // 如果通过统一导出
   ```

### ❌ 禁止的导入

1. **直接导入服务实现**
   ```typescript
   // ❌ 禁止
   import { marketWebSocketService } from '@/modules/market/websocketService'
   
   // ✅ 正确：通过服务注册表
   import { serviceRegistry, SERVICE_KEYS } from '@/core'
   const service = serviceRegistry.get(SERVICE_KEYS.MARKET_WEBSOCKET)
   ```

2. **直接导入模块内部实现**
   ```typescript
   // ❌ 禁止
   import { useLatestTips } from '@/modules/market/composables/latestTipsComposable'
   
   // ✅ 正确：通过模块统一导出入口
   import { useLatestTips } from '@/modules/market'
   ```

3. **使用相对路径深度导入**
   ```typescript
   // ❌ 禁止
   import Component from '../../components/Market/Component.vue'
   
   // ✅ 正确：通过统一导出入口
   import { MarketComponents } from '@/components/Market'
   ```

4. **直接导入子组件**
   ```typescript
   // ❌ 禁止
   import SubComponent from './SubComponent.vue'
   
   // ✅ 正确：通过组件目录的统一导出
   import { ComponentGroupComponents } from './index'
   ```

5. **跨模块的直接调用**
   ```typescript
   // ❌ 禁止
   import { someFunction } from '@/modules/market/utils/someUtil'
   
   // ✅ 正确：通过事件总线或模块统一导出
   ```

## 解耦原则

1. **依赖注入**: 通过注册表获取依赖
2. **接口隔离**: 依赖接口而非具体实现
3. **动态导入**: 使用动态导入避免循环依赖
4. **统一导出**: 通过统一入口访问所有功能
5. **事件通信**: 模块间通过事件总线通信

## 检查清单

在添加新代码时，请检查：

- [ ] 是否直接导入了服务实现？
- [ ] 是否使用了相对路径深度导入？
- [ ] 是否直接导入了模块内部实现？
- [ ] 是否通过统一导出入口访问功能？
- [ ] 模块间通信是否通过事件总线？

遵循这些规则可以确保代码完全解耦，提高可维护性和可扩展性。

