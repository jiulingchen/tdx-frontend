# RiskWarning 组件

## 概述
RiskWarning 是一个独立的组件模块，专门用于展示"风险提示"数据。它提供了全面的风险信息展示、风险分类、风险指标和风险提醒功能。

## 功能特性
- 风险内容展示
- 风险分类管理
- 风险指标表格
- 风险摘要信息
- 风险提醒事项
- 原始内容展示
- 原文查看功能
- 响应式设计

## 组件结构
```
RiskWarning/
├── RiskWarning.vue    # 主组件
├── index.ts           # 导出文件
└── README.md          # 说明文档
```

## 使用方法
```vue
<template>
  <RiskWarning 
    :data="riskData"
    :importance="'high'"
    :date="'2025-09-17'"
    :source="'数据解析'"
    :original-content="originalContent"
  />
</template>

<script setup>
import { RiskWarning } from '@/components/Market/RiskWarning'

const riskData = {
  content: '公司存在财务风险，请注意投资风险',
  categories: [
    {
      name: '财务风险',
      type: 'financial',
      level: 'high',
      description: '公司财务状况存在不确定性',
      details: ['现金流紧张', '负债率较高', '盈利能力下降']
    }
  ],
  indicators: {
    headers: ['风险指标', '当前值', '警戒线', '风险等级'],
    rows: [
      ['资产负债率', '65%', '60%', '高风险'],
      ['流动比率', '1.2', '2.0', '中风险']
    ]
  },
  summary: [
    { label: '整体风险等级', value: '高风险', type: 'high' },
    { label: '风险点数量', value: '5个', type: 'medium' }
  ],
  reminders: [
    {
      title: '投资风险提醒',
      content: '请谨慎投资，注意风险控制',
      severity: 'high',
      actions: ['关注财务报告', '监控市场变化', '控制仓位']
    }
  ]
}
</script>
```

## Props
- `data`: RiskData - 风险提示数据
- `importance`: string - 重要性级别 (high/medium/low)
- `date`: string - 日期
- `source`: string - 数据来源
- `original-content`: string - 原始内容

## 数据结构
```typescript
interface RiskData {
  content?: string                    // 风险内容
  categories?: Array<{               // 风险分类
    name: string
    type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other'
    level: 'high' | 'medium' | 'low'
    description: string
    details?: string[]
  }>
  indicators?: {                     // 风险指标
    headers?: string[]
    rows?: any[][]
  }
  summary?: Array<{                  // 风险摘要
    label: string
    value: string
    type?: 'high' | 'medium' | 'low' | 'neutral'
  }>
  reminders?: Array<{               // 风险提醒
    title: string
    content: string
    severity: 'high' | 'medium' | 'low'
    actions?: string[]
  }>
  rawContent?: string               // 原始内容
}
```

## 风险分类类型
- **financial**: 财务风险（💰）
- **operational**: 运营风险（⚙️）
- **market**: 市场风险（📈）
- **regulatory**: 监管风险（📋）
- **other**: 其他风险（⚠️）

## 风险等级
- **high**: 高风险（红色）
- **medium**: 中风险（橙色）
- **low**: 低风险（绿色）

## 样式特性
- 红色主题的风险警告样式
- 风险分类图标和颜色区分
- 风险指标表格展示
- 风险提醒事项突出显示
- 响应式网格布局
- 悬停效果和过渡动画

## 依赖
- Element Plus UI 组件库
- Vue 3 Composition API
