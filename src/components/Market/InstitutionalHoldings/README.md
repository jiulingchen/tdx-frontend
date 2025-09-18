# InstitutionalHoldings 组件

## 概述
InstitutionalHoldings 是一个独立的组件模块，专门用于展示"机构持股变化"数据。它提供了丰富的表格展示、摘要信息和趋势分析功能。

## 功能特性
- 机构持股数据表格展示
- 持股摘要信息网格
- 持股变化趋势分析
- 原始内容展示
- 原文查看功能
- 响应式设计

## 组件结构
```
InstitutionalHoldings/
├── InstitutionalHoldings.vue    # 主组件
├── index.ts                     # 导出文件
└── README.md                    # 说明文档
```

## 使用方法
```vue
<template>
  <InstitutionalHoldings 
    :data="holdingsData"
    :importance="'high'"
    :date="'2025-09-17'"
    :source="'数据解析'"
    :original-content="originalContent"
  />
</template>

<script setup>
import { InstitutionalHoldings } from '@/components/Market/InstitutionalHoldings'

const holdingsData = {
  headers: ['报告日期', '2025-06-30', '2025-03-31', '2024-12-31'],
  rows: [
    ['机构数量', '123', '118', '115'],
    ['累计持有', '45.2亿', '42.8亿', '40.1亿']
  ],
  summary: [
    { label: '机构数量变化', value: '+5', type: 'positive' },
    { label: '持股比例', value: '12.5%', type: 'neutral' }
  ],
  trends: [
    {
      period: '2025年Q2',
      change: '增加',
      details: ['机构数量增加5家', '持股比例上升0.8%']
    }
  ]
}
</script>
```

## Props
- `data`: HoldingsData - 机构持股数据
- `importance`: string - 重要性级别 (high/medium/low)
- `date`: string - 日期
- `source`: string - 数据来源
- `original-content`: string - 原始内容

## 数据结构
```typescript
interface HoldingsData {
  headers?: string[]           // 表格头部
  rows?: any[][]              // 表格数据行
  summary?: Array<{           // 摘要信息
    label: string
    value: string
    type?: 'positive' | 'negative' | 'neutral'
  }>
  trends?: Array<{            // 趋势数据
    period: string
    change: string
    details: string[]
  }>
  rawContent?: string         // 原始内容
}
```

## 样式特性
- 粘性表格头部和首列
- 数值颜色区分（正负变化）
- 单元格特殊状态标识（增加/减少/新进/退出）
- 响应式网格布局
- 悬停效果和过渡动画

## 依赖
- Element Plus UI 组件库
- Vue 3 Composition API
