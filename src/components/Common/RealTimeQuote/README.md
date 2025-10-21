# 通用实时报价组件

## 概述

通用实时报价组件是一个可复用的 Vue 组件模块，支持股票、可转债、ETF 等不同金融产品的实时行情展示。

## 组件结构

```
RealTimeQuote/
├── index.ts                  # 组件导出入口
├── RealTimeQuoteCard.vue     # 实时报价卡片组件
├── RealTimeQuoteSection.vue  # 实时报价区域组件（带标题和关闭按钮）
├── RealTimeQuoteWrapper.vue  # 实时报价包装器组件（带卡片样式和关闭按钮）
├── useRealTimeQuote.ts       # 核心组合式函数
├── types.ts                  # 类型定义
├── adapters/                 # 数据适配器
│   ├── index.ts              # 适配器导出入口
│   ├── stockAdapter.ts       # 股票数据适配器
│   ├── cbAdapter.ts          # 可转债数据适配器
│   ├── etfAdapter.ts         # ETF数据适配器
│   └── marketAdapter.ts      # 市场数据适配器
```

## 使用方法

### 1. 基本使用

```vue
<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :fetch-data="fetchData"
  />
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'

const symbol = '000001'
const market = 'SZ'
const fetchData = fetchStockQuote
</script>
```

### 2. 使用预定义适配器

```vue
<template>
  <RealTimeQuoteCard 
    :symbol="symbol" 
    :market="market" 
    :fetch-data="fetchCbQuote"
  />
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
</script>
```

### 3. 使用带包装区域的组件

```vue
<template>
  <RealTimeQuoteSection
    v-if="showQuote"
    :symbol="symbol"
    :market="market"
    :fetch-data="fetchCbQuote"
    @close="showQuote = false"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RealTimeQuoteSection } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'

const showQuote = ref(true)
const symbol = '123456'
const market = 'SH'
</script>
```

### 4. 使用带卡片样式的包装器组件

```vue
<template>
  <RealTimeQuoteWrapper
    v-if="quote"
    :symbol="quote.symbol"
    :market="quote.market"
    :quote="adaptedQuote"
    :fetch-data="fetchStockQuote"
    @close="onClose"
    @update:quote="onQuoteUpdate"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RealTimeQuoteWrapper } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'
import { adaptMarketQuote } from '@/components/Common/RealTimeQuote/adapters/marketAdapter'

// 假设你有一个原始的报价对象
const quote = {
  symbol: '000001',
  market: 'SZ',
  name: '平安银行',
  last: 12.5,
  // ... 其他字段
}

// 使用适配器转换数据格式
const adaptedQuote = computed(() => {
  return quote ? adaptMarketQuote(quote) : undefined
})

const onClose = () => {
  // 处理关闭事件
}

const onQuoteUpdate = (quote) => {
  // 处理报价更新事件
}
</script>
```

## 自定义数据源

如果需要支持新的金融产品类型，可以创建自定义适配器：

```ts
// adapters/customAdapter.ts
import type { RealTimeQuoteData } from '../types'

export async function fetchCustomQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  // 实现获取自定义产品行情的逻辑
  const response = await fetch(`/api/custom/${symbol}?market=${market}`)
  const data = await response.json()
  
  return {
    symbol: data.symbol,
    name: data.name,
    market: data.market,
    lastPrice: data.lastPrice,
    change: data.change,
    changePercent: data.changePercent,
    volume: data.volume,
    turnover: data.turnover,
    open: data.open,
    high: data.high,
    low: data.low,
    prevClose: data.prevClose,
    updateTime: data.updateTime
  }
}
```

## Props 说明

### RealTimeQuoteCard Props

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| symbol | string | undefined | 产品代码 |
| market | string | undefined | 市场代码 |
| quote | RealTimeQuoteData | undefined | 初始行情数据 |
| autoRefreshInterval | number | 5000 | 自动刷新间隔（毫秒） |
| showRefreshControls | boolean | true | 是否显示刷新控制 |
| priceDecimals | number | 2 | 价格小数位数 |
| fetchData | Function | undefined | 获取数据的函数 |

### RealTimeQuoteSection Props

继承 RealTimeQuoteCard 的所有 Props，并额外支持：

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| (继承所有 RealTimeQuoteCard 的 Props) | | | |

### RealTimeQuoteWrapper Props

继承 RealTimeQuoteCard 的所有 Props，并额外支持：

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| (继承所有 RealTimeQuoteCard 的 Props) | | | |

## Events 说明

### RealTimeQuoteCard Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| update:quote | RealTimeQuoteData | 行情数据更新时触发 |

### RealTimeQuoteSection Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| close | - | 关闭按钮点击时触发 |
| update:quote | RealTimeQuoteData | 行情数据更新时触发 |

### RealTimeQuoteWrapper Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| close | - | 关闭按钮点击时触发 |
| update:quote | RealTimeQuoteData | 行情数据更新时触发 |

## 样式定制

组件使用 CSS Modules 和 scoped styles，可以通过以下方式定制样式：

1. 覆盖默认样式类：
```css
.real-time-quote-card {
  /* 自定义样式 */
}
```

2. 使用深度选择器修改子组件样式：
```css
.real-time-quote-card ::v-deep(.price) {
  /* 自定义价格样式 */
}
```

## 扩展性

该组件设计具有良好的扩展性：

1. **数据适配器模式**：通过适配器模式支持不同类型的数据源
2. **插槽支持**：可以扩展自定义内容区域
3. **事件系统**：提供丰富的事件用于交互处理
4. **类型安全**：完整的 TypeScript 类型定义