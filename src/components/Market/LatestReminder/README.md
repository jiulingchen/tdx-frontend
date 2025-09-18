# LatestReminder 组件

## 概述
LatestReminder 是一个独立的组件模块，专门用于展示"最新提醒"数据。它将复杂的表格数据以统一、美观的方式呈现。

## 功能特性
- 主要指标表格展示
- 关键指标摘要
- 最新事项分类展示
- 附加表格（如近五年每股收益对比、最新评级等）
- 原文查看功能
- 响应式设计

## 组件结构
```
LatestReminder/
├── LatestReminder.vue    # 主组件
├── index.ts             # 导出文件
└── README.md            # 说明文档
```

## 使用方法
```vue
<template>
  <LatestReminder 
    :data="latestTipData"
    :importance="'high'"
    :date="'2025-09-17'"
    :source="'数据解析'"
    :original-content="originalContent"
  />
</template>

<script setup>
import { LatestReminder } from '@/components/Market/LatestReminder'
</script>
```

## Props
- `data`: LatestTipData - 最新提醒数据
- `importance`: string - 重要性级别 (high/medium/low)
- `date`: string - 日期
- `source`: string - 数据来源
- `original-content`: string - 原始内容

## 依赖
- ComplexTable 组件 (用于复杂表格展示)
- Element Plus UI 组件库
