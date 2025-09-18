# ConceptSectors 组件

## 概述
ConceptSectors 是一个独立的组件模块，专门用于展示"概念板块"数据。它提供了丰富的概念板块信息展示、热门概念标签和趋势分析功能。

## 功能特性
- 概念板块数据表格展示
- 概念摘要信息网格
- 热门概念标签展示
- 概念板块趋势分析
- 原始内容展示
- 原文查看功能
- 响应式设计

## 组件结构
```
ConceptSectors/
├── ConceptSectors.vue    # 主组件
├── index.ts              # 导出文件
└── README.md             # 说明文档
```

## 使用方法
```vue
<template>
  <ConceptSectors 
    :data="conceptData"
    :importance="'high'"
    :date="'2025-09-17'"
    :source="'数据解析'"
    :original-content="originalContent"
  />
</template>

<script setup>
import { ConceptSectors } from '@/components/Market/ConceptSectors'

const conceptData = {
  headers: ['概念板块', '涨跌幅', '成交量', '换手率', '主力净流入'],
  rows: [
    ['人工智能', '+5.2%', '12.5亿', '3.8%', '+2.1亿'],
    ['新能源汽车', '+3.1%', '8.9亿', '2.5%', '+1.5亿']
  ],
  summary: [
    { label: '热门概念数量', value: '15个', type: 'positive' },
    { label: '平均涨跌幅', value: '+2.8%', type: 'positive' }
  ],
  hotConcepts: [
    { name: '人工智能', change: '+5.2%', type: 'hot' },
    { name: '新能源汽车', change: '+3.1%', type: 'rising' }
  ],
  trends: [
    {
      concept: '人工智能',
      change: '上涨',
      details: ['成交量放大', '主力净流入', '技术突破']
    }
  ]
}
</script>
```

## Props
- `data`: ConceptData - 概念板块数据
- `importance`: string - 重要性级别 (high/medium/low)
- `date`: string - 日期
- `source`: string - 数据来源
- `original-content`: string - 原始内容

## 数据结构
```typescript
interface ConceptData {
  headers?: string[]           // 表格头部
  rows?: any[][]              // 表格数据行
  summary?: Array<{           // 摘要信息
    label: string
    value: string
    type?: 'positive' | 'negative' | 'neutral'
  }>
  hotConcepts?: Array<{       // 热门概念
    name: string
    change?: string
    type?: 'hot' | 'rising' | 'falling' | 'stable'
  }>
  trends?: Array<{            // 趋势数据
    concept: string
    change: string
    details: string[]
  }>
  rawContent?: string         // 原始内容
}
```

## 样式特性
- 粘性表格头部和首列
- 概念板块颜色区分（上涨/下跌/热门/新兴）
- 热门概念标签展示
- 趋势分析可视化
- 响应式网格布局
- 悬停效果和过渡动画

## 概念类型
- **hot**: 热门概念（红色标签）
- **rising**: 上涨概念（绿色标签）
- **falling**: 下跌概念（橙色标签）
- **stable**: 稳定概念（蓝色标签）

## 依赖
- Element Plus UI 组件库
- Vue 3 Composition API
