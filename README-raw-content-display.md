# 原始数据展示功能说明

## 功能概述
根据用户需求，我们实现了直接展示API接口返回的原始content数据功能，避免复杂的解析逻辑带来的问题。

## 实现细节

### 1. 添加原始数据计算属性
在 `src/components/CompanyProfile.ts` 中添加了 `rawContent` 计算属性：

```typescript
const rawContent = computed(() => profile.value?.content || '')
```

### 2. 创建原始数据显示组件
创建了新的组件 `src/components/Market/CompanyProfileSection/RawContent.vue`，用于展示原始数据：

- 使用 `<pre>` 标签保持原始格式
- 添加了滚动条支持，处理长内容显示
- 使用等宽字体提高可读性
- 添加了说明性提示信息

### 3. 集成到主组件
在 `src/components/Market/CompanyProfileSection.vue` 中集成原始数据显示组件：

- 在模板中添加 `<RawContent :content="rawContent" />`
- 在脚本中导入并使用 `rawContent` 计算属性

## 使用方式
现在公司概况页面会同时显示：

1. **原始数据** - 未经任何处理的API返回内容
2. **解析数据** - 原有的解析后显示内容

用户可以通过对比两种显示方式来验证数据的完整性和解析逻辑的正确性。

## 优势
- 简化实现，避免复杂的解析逻辑
- 保证数据完整性，不会因为解析错误而丢失信息
- 便于调试和问题排查
- 用户可以同时看到原始数据和解析后的数据

## 注意事项
- 原始数据展示仅用于调试和验证目的
- 在生产环境中可以考虑添加开关控制是否显示原始数据
- 原始数据可能包含敏感信息，注意数据安全