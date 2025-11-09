# Toolbox 模块架构说明

## 解耦架构设计

本模块采用依赖注入和接口抽象的设计模式，确保所有组件都是解耦的，不存在强制关联性和交叉逻辑。

## 架构层次

### 1. 类型定义层 (`types/`)
- **职责**: 定义所有公共接口和类型
- **特点**: 不依赖任何具体实现，完全独立
- **文件**:
  - `index.ts`: 数据模型类型定义
  - `toolboxApi.interface.ts`: API 接口定义
  - `calculators.interface.ts`: 计算器接口定义
  - `chartRenderer.interface.ts`: 图表渲染器接口定义

### 2. 服务层 (`services/`)
- **职责**: 实现接口，提供具体功能
- **特点**: 通过适配器模式连接接口和实现
- **文件**:
  - `toolboxApiAdapter.ts`: 将 toolboxApi 适配为 IToolboxApi
  - `calculatorsAdapter.ts`: 将 calculators 适配为 ICalculators
  - `chartRendererService.ts`: 图表渲染服务实现
  - `requestControllerService.ts`: 请求控制器服务（实例级别，避免状态交叉）

### 3. Composable 层 (`composables/`)
- **职责**: Vue 组合式 API 封装
- **特点**: 通过依赖注入接收服务，不直接依赖具体实现
- **文件**:
  - `toolboxComposable.ts`: 工具箱数据管理
  - `toolServiceComposable.ts`: 工具服务计算管理

### 4. 组件层 (`components/Toolbox/`)
- **职责**: UI 组件实现
- **特点**: 通过 props 接收数据和服务，不直接导入 composable

## 解耦原则

### 1. 依赖注入
- 所有 composable 都通过参数接收依赖
- 组件通过 props 接收服务实例
- 避免直接导入具体实现

### 2. 接口抽象
- 所有外部依赖都通过接口定义
- 实现通过适配器连接到接口
- 便于测试和替换

### 3. 实例级别状态管理
- 请求控制器使用实例级别，避免全局状态交叉
- 每个 composable 实例都有独立的状态

### 4. 统一导出
- 所有模块通过 `index.ts` 统一导出
- 避免直接导入内部实现路径
- 提供清晰的公共 API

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
// 子组件通过 props 接收服务
const props = defineProps<{
  toolService: UseToolServiceReturn
}>()
</script>
```

## 注意事项

1. **不要直接导入内部实现**: 始终从 `@/modules/toolbox` 导入
2. **使用接口类型**: 使用 `IToolboxApi` 等接口类型，而不是具体实现
3. **实例级别状态**: 每个组件实例都应该有自己的服务实例
4. **生命周期管理**: 在组件卸载时调用 `dispose()` 清理资源

## 文件结构

```
src/modules/toolbox/
├── types/                  # 类型定义（独立，不依赖实现）
│   ├── index.ts
│   ├── toolboxApi.interface.ts
│   ├── calculators.interface.ts
│   └── chartRenderer.interface.ts
├── services/               # 服务实现（通过适配器连接接口）
│   ├── toolboxApiAdapter.ts
│   ├── calculatorsAdapter.ts
│   ├── chartRendererService.ts
│   └── requestControllerService.ts
├── composables/            # Composable（使用依赖注入）
│   ├── toolboxComposable.ts
│   └── toolServiceComposable.ts
├── utils/                  # 工具函数（纯函数，无副作用）
│   └── calculators.ts
├── toolboxApi.ts           # API 实现（被适配器包装）
├── toolbox.ts              # Pinia Store（使用适配器）
├── index.ts                # 统一导出入口
└── index.d.ts              # 类型定义导出
```

## 解耦检查清单

- ✅ 所有 composable 使用依赖注入
- ✅ 所有类型定义独立，不依赖实现
- ✅ 所有服务通过接口抽象
- ✅ 请求控制器使用实例级别
- ✅ 组件通过 props 接收服务
- ✅ 统一导出，避免直接导入内部路径
- ✅ 无生命周期钩子在 composable 中
- ✅ 无全局状态交叉

