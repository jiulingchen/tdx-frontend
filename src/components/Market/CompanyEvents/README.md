# 公司大事组件

## 功能概述

公司大事组件用于展示股票公司的重大事件、公告、财务报告等信息。该组件通过调用API获取数据，并智能解析内容，按类型和重要性进行分类展示。

## API接口

- **接口地址**: `http://localhost:8000/api/market/company-events`
- **请求参数**:
  - `symbol`: 股票代码 (如: 000001)
  - `market`: 市场代码 (SH/SZ)
  - `limit`: 返回数据条数限制 (默认: 10)

## 组件结构

```
CompanyEvents/
├── index.vue                 # 主组件，包含统计信息和事件列表
├── CompanyEventsList.vue     # 事件列表组件，按类型分组显示
├── CompanyEventItem.vue      # 单个事件项组件
└── README.md                # 说明文档
```

## 数据解析

组件会自动解析API返回的content数据，识别以下信息：

### 事件类型
- **公告**: 公司公告、通知等
- **重大事项**: 重要事件、重大变更等
- **财务报告**: 财务数据、业绩报告等
- **股东大会**: 股东大会相关事件
- **其他**: 其他类型事件

### 重要性级别
- **高**: 重要、重大、紧急事件
- **中**: 一般重要性事件
- **低**: 普通事件

### 解析规则
1. 自动识别日期格式 (YYYY-MM-DD 或 YYYY年MM月DD日)
2. 根据关键词判断事件类型和重要性
3. 提取事件标题和详细内容
4. 设置默认来源为"公司公告"

## 使用方法

### 在LatestTips.vue中使用

```vue
<template>
  <el-tab-pane label="公司大事" name="companyEvents">
    <CompanyEventsSection
      :symbol="symbol"
      :market="market"
    />
  </el-tab-pane>
</template>

<script setup>
import CompanyEventsSection from './CompanyEvents/index.vue'
</script>
```

### 独立使用

```vue
<template>
  <CompanyEventsSection
    :symbol="'000001'"
    :market="'SZ'"
    :limit="20"
  />
</template>

<script setup>
import CompanyEventsSection from '@/components/Market/CompanyEvents/index.vue'
</script>
```

## Props

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| symbol | string | - | 股票代码 |
| market | 'SH' \| 'SZ' | 'SZ' | 市场代码 |
| limit | number | 10 | 返回数据条数限制 |

## 特性

1. **智能解析**: 自动解析API返回的文本内容，提取结构化数据
2. **分类展示**: 按事件类型分组显示，便于查看
3. **重要性标识**: 用不同颜色标签标识事件重要性
4. **响应式设计**: 支持移动端和桌面端显示
5. **缓存机制**: 使用API缓存减少重复请求
6. **错误处理**: 完善的错误处理和用户提示

## 样式定制

组件使用Element Plus的样式系统，可以通过CSS变量或覆盖样式类进行定制：

```css
.company-events {
  /* 自定义样式 */
}

.event-type-section {
  /* 事件类型区域样式 */
}

.company-event-item {
  /* 单个事件项样式 */
}
```

## 注意事项

1. 确保API服务正常运行
2. 股票代码和市场代码需要正确匹配
3. 解析功能基于常见的中文格式，特殊格式可能需要调整解析规则
4. 建议设置合理的limit值，避免一次性加载过多数据
