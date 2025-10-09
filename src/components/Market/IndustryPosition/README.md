# 行业地位组件

## 概述

行业地位组件用于解析和展示股票在所属行业中的排名和表现数据，包括行情数据、市值数据、财务数据、成长能力和收益能力等维度的分析。

## 功能特性

- 📊 **多维度数据展示**：行情、市值、财务、成长、收益能力
- 🎨 **美观的表格展示**：使用Element Plus表格组件
- 📱 **响应式设计**：支持移动端和桌面端
- 🔍 **数据解析**：自动解析原始文本数据
- 🎯 **排名展示**：清晰的行业排名信息
- 📈 **趋势标识**：涨跌幅和指标的颜色标识

## 组件结构

```
IndustryPosition/
├── IndustryPositionSection.vue    # 主展示组件
├── README.md                      # 说明文档
└── ...
```

## 使用方法

### 1. 基本使用

```vue
<template>
  <IndustryPositionSection 
    :data="industryPositionData"
    :loading="isLoading"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import IndustryPositionSection from '@/components/Market/IndustryPosition/IndustryPositionSection.vue'
import { parseIndustryPosition } from '@/modules/market/parsers/industryPositionParser'
import type { IndustryPositionData } from '@/modules/market/types/industryPositionTypes'

const industryPositionData = ref<IndustryPositionData | null>(null)
const isLoading = ref(false)

// 解析数据
const parseData = (rawContent: string) => {
  isLoading.value = true
  try {
    industryPositionData.value = parseIndustryPosition(rawContent)
  } catch (error) {
    console.error('解析失败:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
```

### 2. 使用组合式函数

```vue
<template>
  <IndustryPositionSection 
    :data="parsedData"
    :loading="loading"
  />
</template>

<script setup lang="ts">
import { useIndustryPosition } from '@/modules/market/composables/useIndustryPosition'

const { parsedData, loading, parseData } = useIndustryPosition()

// 解析数据
parseData(rawContent)
</script>
```

### 3. 使用状态管理

```vue
<template>
  <IndustryPositionSection 
    :data="data"
    :loading="loading"
  />
</template>

<script setup lang="ts">
import { useIndustryPositionStore } from '@/modules/market/industryPosition'

const { data, loading, parseAndSetData } = useIndustryPositionStore()

// 解析并设置数据
parseAndSetData(rawContent)
</script>
```

## 数据格式

### 输入数据格式

组件接受以下格式的原始文本数据：

```
【1.行业地位】
【所属行业】
食品饮料--白酒Ⅱ--白酒Ⅲ共(21)家

【公司行情数据】（不足周期则以实际交易日统计） 截止日期：2025-09-30
排名    代码          简称       5日涨跌幅(％)    20日涨跌幅(％)      60日涨跌幅(％)     120日涨跌幅(％)       市盈率(TTM)
─────────────────────────────────────────────────────────────
1      000995       皇台酒业              2.56               0.0                0.42               13.03             96.75
...
```

### 解析后的数据结构

```typescript
interface IndustryPositionData {
  industryInfo: {
    industry: string
    totalCompanies: number
  }
  marketData: {
    date: string
    companies: CompanyMarketData[]
  }
  marketCapData: {
    date: string
    companies: CompanyMarketCapData[]
  }
  financialData: {
    date: string
    companies: CompanyFinancialData[]
  }
  growthData: {
    date: string
    companies: CompanyGrowthData[]
    industryComparison: IndustryComparison
    industryAverage: IndustryAverage
    relativeComparison: RelativeIndustryComparison
  }
  profitabilityData: {
    date: string
    companies: CompanyProfitabilityData[]
    industryComparison: IndustryComparison
    industryAverage: IndustryAverage
    relativeComparison: RelativeIndustryComparison
  }
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| data | `IndustryPositionData \| null` | `null` | 解析后的行业地位数据 |
| loading | `boolean` | `false` | 加载状态 |

## 样式特性

- **颜色标识**：
  - 正数：红色（涨）
  - 负数：绿色（跌）
  - 中性：灰色
  - 优秀指标：橙色
  - 良好指标：蓝色

- **响应式设计**：
  - 桌面端：完整表格展示
  - 移动端：紧凑布局，可滚动

## 测试

可以使用 `IndustryPositionTest.vue` 页面进行测试：

```bash
# 访问测试页面
/industry-position-test
```

## 相关文件

- **类型定义**：`src/modules/market/types/industryPositionTypes.ts`
- **数据解析器**：`src/modules/market/parsers/industryPositionParser.ts`
- **组合式函数**：`src/modules/market/composables/useIndustryPosition.ts`
- **状态管理**：`src/modules/market/industryPosition.ts`
- **测试页面**：`src/views/IndustryPositionTest.vue`
