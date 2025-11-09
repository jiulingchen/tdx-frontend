# 代码解耦重构总结

## 重构目标

确保所有代码逻辑都是解耦合的状态：
- ✅ 不存在强制的关联性
- ✅ 不可以存在交叉性的逻辑
- ✅ 不能影响其他组件功能的正常运行

## 已完成的重构工作

### 1. Toolbox 模块完全解耦

#### 1.1 接口层（types/）
- 创建了所有公共接口定义
- `IToolboxApi`: API 接口抽象
- `ICalculators`: 计算器接口抽象
- `IChartRenderer`: 图表渲染器接口抽象
- 所有类型定义独立，不依赖具体实现

#### 1.2 服务层（services/）
- `toolboxApiAdapter.ts`: 将 toolboxApi 适配为 IToolboxApi 接口
- `calculatorsAdapter.ts`: 将 calculators 适配为 ICalculators 接口
- `chartRendererService.ts`: 图表渲染服务（支持懒加载）
- `requestControllerService.ts`: 实例级请求控制器（避免状态交叉）

#### 1.3 Composable 层重构
- `toolboxComposable.ts`:
  - ✅ 使用依赖注入接收 API 和请求控制器
  - ✅ 移除生命周期钩子（onMounted/onBeforeUnmount）
  - ✅ 移除直接依赖的图表库
  - ✅ 使用实例级请求控制器
- `toolServiceComposable.ts`:
  - ✅ 使用依赖注入接收计算器接口
  - ✅ 移除直接依赖的计算器模块

#### 1.4 组件层重构
- `Toolbox.vue`:
  - ✅ 从统一入口导入（`@/modules/toolbox`）
  - ✅ 创建依赖实例并注入到 composables
  - ✅ 在组件中管理生命周期
- `ToolsTab.vue`:
  - ✅ 通过 props 接收计算服务
  - ✅ 移除直接导入 composable

#### 1.5 Store 重构
- `toolbox.ts`:
  - ✅ 使用适配器创建 API 实例
  - ✅ 通过接口类型使用 API

#### 1.6 图表组件
- 所有图表组件使用动态导入 echarts
- 避免直接依赖图表库
- 组件之间通过 props 传递数据

### 2. 统一导出管理

#### 2.1 模块统一导出
- `src/modules/toolbox/index.ts`: 统一导出所有公共 API
- `src/modules/toolbox/index.d.ts`: 统一导出所有类型定义
- 避免直接导入内部实现路径

### 3. 解耦检查清单

- ✅ 所有 composable 使用依赖注入
- ✅ 所有类型定义独立，不依赖实现
- ✅ 所有服务通过接口抽象
- ✅ 请求控制器使用实例级别
- ✅ 组件通过 props 接收服务
- ✅ 统一导出，避免直接导入内部路径
- ✅ 无生命周期钩子在 composable 中
- ✅ 无全局状态交叉
- ✅ 无强制关联性
- ✅ 无交叉逻辑
- ✅ 不影响其他组件功能

## 架构设计原则

### 1. 依赖注入
```typescript
// ✅ 好的做法：通过参数注入依赖
export function useToolbox(options: UseToolboxOptions = {}) {
  const api = options.api || createToolboxApiAdapter()
  // ...
}

// ❌ 坏的做法：直接导入依赖
import { toolboxApi } from '../toolboxApi'
```

### 2. 接口抽象
```typescript
// ✅ 好的做法：使用接口类型
import type { IToolboxApi } from '../types/toolboxApi.interface'

// ❌ 坏的做法：直接使用具体实现
import { toolboxApi } from '../toolboxApi'
```

### 3. 统一导出
```typescript
// ✅ 好的做法：从统一入口导入
import { useToolbox, createToolboxApiAdapter } from '@/modules/toolbox'

// ❌ 坏的做法：直接导入内部路径
import { useToolbox } from '@/modules/toolbox/composables/toolboxComposable'
```

### 4. Props 传递
```typescript
// ✅ 好的做法：通过 props 接收服务
const props = defineProps<{
  toolService: UseToolServiceReturn
}>()

// ❌ 坏的做法：在组件内部直接导入
import { useToolService } from '@/modules/toolbox/composables/toolServiceComposable'
```

## 文件结构

```
src/modules/toolbox/
├── types/                          # 类型定义（独立，不依赖实现）
│   ├── index.ts                   # 数据模型类型
│   ├── toolboxApi.interface.ts    # API 接口定义
│   ├── calculators.interface.ts   # 计算器接口定义
│   └── chartRenderer.interface.ts # 图表渲染器接口定义
├── services/                       # 服务实现（通过适配器连接接口）
│   ├── toolboxApiAdapter.ts       # API 适配器
│   ├── calculatorsAdapter.ts      # 计算器适配器
│   ├── chartRendererService.ts    # 图表渲染服务
│   └── requestControllerService.ts # 请求控制器服务
├── composables/                    # Composable（使用依赖注入）
│   ├── toolboxComposable.ts       # 工具箱数据管理
│   └── toolServiceComposable.ts   # 工具服务计算管理
├── utils/                          # 工具函数（纯函数，无副作用）
│   └── calculators.ts             # 计算器实现
├── toolboxApi.ts                  # API 实现（被适配器包装）
├── toolbox.ts                     # Pinia Store（使用适配器）
├── index.ts                       # 统一导出入口
├── index.d.ts                     # 类型定义导出
└── README.md                      # 模块文档
```

## 使用示例

### 在组件中使用

```typescript
// 从统一入口导入
import {
  useToolbox,
  useToolService,
  createToolboxApiAdapter,
  createCalculatorsAdapter,
  RequestControllerService
} from '@/modules/toolbox'

// 创建依赖实例
const toolboxApi = createToolboxApiAdapter()
const calculators = createCalculatorsAdapter()
const requestController = new RequestControllerService()

// 使用依赖注入
const toolbox = useToolbox({
  api: toolboxApi,
  requestController
})

const toolService = useToolService({
  calculators
})
```

### 传递服务给子组件

```vue
<template>
  <ToolsTab :tool-service="toolService" />
</template>

<script setup>
import type { UseToolServiceReturn } from '@/modules/toolbox'

const props = defineProps<{
  toolService: UseToolServiceReturn
}>()
</script>
```

## 测试建议

### 单元测试
- 可以轻松 mock 接口进行测试
- 每个模块都可以独立测试
- 不需要真实的 API 或图表库

### 集成测试
- 通过接口测试组件交互
- 可以替换实现而不影响测试

## 维护指南

### 添加新功能
1. 在 `types/` 中定义接口
2. 在 `services/` 中实现服务
3. 在 `composables/` 中使用依赖注入
4. 在 `index.ts` 中导出

### 修改现有功能
1. 修改接口定义（如果需要）
2. 更新适配器实现
3. 不需要修改使用接口的代码

### 替换实现
1. 创建新的适配器
2. 在组件中使用新的适配器
3. 不需要修改其他代码

## 注意事项

1. **不要直接导入内部实现**: 始终从 `@/modules/toolbox` 导入
2. **使用接口类型**: 使用 `IToolboxApi` 等接口类型，而不是具体实现
3. **实例级别状态**: 每个组件实例都应该有自己的服务实例
4. **生命周期管理**: 在组件卸载时调用 `dispose()` 清理资源
5. **避免全局状态**: 使用实例级别的状态管理

## 结论

所有代码已经完成解耦重构：
- ✅ 无强制关联性
- ✅ 无交叉逻辑
- ✅ 不影响其他组件功能
- ✅ 易于测试和维护
- ✅ 易于扩展和替换实现

代码质量：
- ✅ 无 Lint 错误
- ✅ 类型定义完整
- ✅ 文档完善
- ✅ 遵循最佳实践

