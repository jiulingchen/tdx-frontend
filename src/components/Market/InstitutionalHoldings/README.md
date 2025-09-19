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
├── InstitutionalHoldings.vue              # 主组件（需要传入数据）
├── StandaloneInstitutionalHoldings.vue    # 独立组件（内置模拟数据）
├── index.ts                               # 导出文件
└── README.md                              # 说明文档
```

## 使用方法

### 方法一：使用主组件（需要传入数据）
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

### 方法二：使用独立组件（内置模拟数据）
```vue
<template>
  <StandaloneInstitutionalHoldings />
</template>

<script setup>
import { StandaloneInstitutionalHoldings } from '@/components/Market/InstitutionalHoldings'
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

## 数据解析器

组件配套有专门的数据解析器，位于 `src/modules/market/institutionalHoldingsParser.ts`，可以将原始文本数据解析为组件所需的数据结构。

解析器支持以下功能：
- 解析包含报告日期、机构数量、累计持有股数等信息的文本数据
- 构建摘要信息，如机构数量变化、最新持仓比例等
- 生成趋势信息，显示不同时期的持股变化情况
- 提供模拟数据支持，确保在没有真实数据时也能显示示例

使用示例：
```typescript
import { parseInstitutionalHoldings } from '@/modules/market/institutionalHoldingsParser'

const content = `报告日期                  2025-06-30    2025-03-31    2024-12-31
机构数量(家)                    1670          1199          1680
累计持有(股)                9.4747亿      9.5294亿      9.5972亿`

const parsedData = parseInstitutionalHoldings(content)
```