# 通用实时报价组件使用示例

## 1. 股票实时报价组件

### 使用预定义适配器

```vue
<template>
  <div>
    <StockRealTimeQuoteCard 
      symbol="000001" 
      market="SZ" 
    />
  </div>
</template>

<script setup lang="ts">
import { StockRealTimeQuoteCard } from '@/components/Stock/StockRealTimeQuoteCard.vue'
</script>
```

### 直接使用通用组件

```vue
<template>
  <div>
    <RealTimeQuoteCard 
      symbol="000001" 
      market="SZ" 
      :fetch-data="fetchStockQuote"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'
</script>
```

## 2. 可转债实时报价组件

### 使用预定义适配器

```vue
<template>
  <div>
    <CbRealTimeQuoteCard 
      symbol="113001" 
      market="SH" 
    />
  </div>
</template>

<script setup lang="ts">
import { CbRealTimeQuoteCard } from '@/components/Cb/CbRealTimeQuoteCard.vue'
</script>
```

### 直接使用通用组件

```vue
<template>
  <div>
    <RealTimeQuoteCard 
      symbol="113001" 
      market="SH" 
      :price-decimals="3"
      :fetch-data="fetchCbQuote"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
</script>
```

## 3. ETF实时报价组件

```vue
<template>
  <div>
    <RealTimeQuoteCard 
      symbol="159919" 
      market="SZ" 
      :fetch-data="fetchEtfQuote"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchEtfQuote } from '@/components/Common/RealTimeQuote/adapters/etfAdapter'
</script>
```

## 4. 带包装区域的实时报价组件

### 股票场景

```vue
<template>
  <div>
    <RealTimeQuoteSection
      v-if="showQuote"
      symbol="000001"
      market="SZ"
      :fetch-data="fetchStockQuote"
      @close="showQuote = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RealTimeQuoteSection } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'

const showQuote = ref(true)
</script>
```

### 可转债场景

```vue
<template>
  <div>
    <RealTimeQuoteSection
      v-if="showQuote"
      symbol="113001"
      market="SH"
      :fetch-data="fetchCbQuote"
      @close="showQuote = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RealTimeQuoteSection } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'

const showQuote = ref(true)
</script>
```

## 5. 自定义数据源适配器

```ts
// adapters/fundAdapter.ts
import type { RealTimeQuoteData } from '../types'

export async function fetchFundQuote(symbol: string, market: string): Promise<RealTimeQuoteData> {
  // 实现获取基金行情的逻辑
  const response = await fetch(`/api/fund/${symbol}?market=${market}`)
  const data = await response.json()
  
  return {
    symbol: data.symbol,
    name: data.name,
    market: data.market,
    lastPrice: data.nav, // 基金使用净值作为价格
    change: data.change,
    changePercent: data.changePercent,
    volume: data.volume,
    turnover: data.turnover,
    open: data.nav, // 基金没有开盘价，使用净值
    high: data.nav, // 基金没有最高价，使用净值
    low: data.nav, // 基金没有最低价，使用净值
    prevClose: data.prevNav, // 基金使用前一日净值
    updateTime: data.updateTime
  }
}
```

使用自定义适配器：

```vue
<template>
  <div>
    <RealTimeQuoteCard 
      symbol="161005" 
      market="SZ" 
      :fetch-data="fetchFundQuote"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchFundQuote } from '@/components/Common/RealTimeQuote/adapters/fundAdapter'
</script>
```

## 6. 组件属性配置

### 实时报价卡片组件 (RealTimeQuoteCard)

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| symbol | string | undefined | 产品代码 |
| market | string | undefined | 市场代码 |
| quote | RealTimeQuoteData | undefined | 初始行情数据 |
| autoRefreshInterval | number | 5000 | 自动刷新间隔（毫秒） |
| showRefreshControls | boolean | true | 是否显示刷新控制 |
| priceDecimals | number | 2 | 价格小数位数 |
| fetchData | Function | undefined | 获取数据的函数 |

### 实时报价区域组件 (RealTimeQuoteSection)

继承 RealTimeQuoteCard 的所有属性，并额外支持关闭事件。

## 7. 事件处理

### 监听行情更新

```vue
<template>
  <div>
    <RealTimeQuoteCard 
      symbol="000001" 
      market="SZ" 
      :fetch-data="fetchStockQuote"
      @update:quote="handleQuoteUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'
import type { RealTimeQuoteData } from '@/components/Common/RealTimeQuote/types'

const handleQuoteUpdate = (quote: RealTimeQuoteData) => {
  console.log('行情更新:', quote)
  // 处理行情更新逻辑
}
</script>
```

### 监听关闭事件

```vue
<template>
  <div>
    <RealTimeQuoteSection
      v-if="showQuote"
      symbol="000001"
      market="SZ"
      :fetch-data="fetchStockQuote"
      @close="handleClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RealTimeQuoteSection } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'

const showQuote = ref(true)

const handleClose = () => {
  showQuote.value = false
  console.log('关闭实时报价区域')
}
</script>
```

## 8. 样式定制

### 全局样式覆盖

```css
/* 在全局样式文件中 */
.real-time-quote-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.real-time-quote-card .price {
  font-size: 32px;
  font-weight: 700;
}
```

### 局部样式覆盖

```vue
<template>
  <div class="custom-quote-container">
    <RealTimeQuoteCard 
      symbol="000001" 
      market="SZ" 
      :fetch-data="fetchStockQuote"
    />
  </div>
</template>

<script setup lang="ts">
import { RealTimeQuoteCard } from '@/components/Common/RealTimeQuote'
import { fetchStockQuote } from '@/components/Common/RealTimeQuote/adapters/stockAdapter'
</script>

<style scoped>
.custom-quote-container ::v-deep(.real-time-quote-card) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.custom-quote-container ::v-deep(.price) {
  color: #ffd700;
}
</style>
```