# 通用列表组件使用说明

通用列表组件是一个可复用的 Vue 组件，可用于展示各种类型的列表数据，如股票、可转债、ETF 等。

## 组件结构

```
GenericList/
├── GenericList.vue       # 主组件
├── useGenericList.ts     # 组合式函数
├── types.ts              # 类型定义
└── index.ts              # 导出文件
```

## 使用方法

### 1. 基本使用

```vue
<template>
  <GenericList
    title="股票列表"
    :items="stockItems"
    :loading="loading"
    :total="total"
    @fetch-list="fetchData"
    @view-details="viewDetails"
  />
</template>

<script setup>
import { GenericList } from '@/components/Common/GenericList'

const stockItems = ref([])
const loading = ref(false)
const total = ref(0)

const fetchData = () => {
  // 获取数据的逻辑
}

const viewDetails = (item) => {
  // 查看详情的逻辑
}
</script>
```

### 2. 自定义列配置

```vue
<template>
  <GenericList
    :columns="customColumns"
    :items="customItems"
    @fetch-list="fetchData"
  />
</template>

<script setup>
import { GenericList } from '@/components/Common/GenericList'

const customColumns = [
  { key: 'symbol', label: '代码', width: '100' },
  { key: 'name', label: '名称', width: '150' },
  { 
    key: 'price', 
    label: '价格', 
    width: '100',
    formatter: (value) => `¥${value.toFixed(2)}`
  }
]
</script>
```

### 3. 在可转债中使用

```vue
<template>
  <GenericList
    title="可转债列表"
    :columns="cbListColumns"
    :items="convertCbItems"
    @fetch-list="fetchCbData"
  />
</template>

<script setup>
import { GenericList } from '@/components/Common/GenericList'
import { cbListColumns, convertCbItemToGeneric } from '@/components/Cb/cbListAdapter'

// 将可转债数据转换为通用格式
const convertCbItems = computed(() => {
  return cbItems.value.map(convertCbItemToGeneric)
})
</script>
```

## 属性说明

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | '列表' | 列表标题 |
| searchPlaceholder | string | '搜索代码或名称' | 搜索框占位符 |
| listMarket | 'SH' \| 'SZ' | 'SH' | 市场类型 |
| loading | boolean | false | 加载状态 |
| items | GenericListItem[] | [] | 列表数据 |
| page | number | 1 | 当前页码 |
| pageSize | number | 10 | 每页数量 |
| total | number | 0 | 数据总数 |
| columns | ColumnConfig[] | 默认列配置 | 列配置 |
| cardClass | string | 'generic-list-card' | 卡片类名 |

## 事件说明

| 事件名 | 参数 | 说明 |
| --- | --- | --- |
| update:listMarket | 'SH' \| 'SZ' | 市场类型变更 |
| fetch-list | - | 获取列表数据 |
| page-change | page: number | 页码变更 |
| size-change | size: number | 页面大小变更 |
| search | keyword: string | 搜索关键词 |
| refresh | - | 刷新数据 |
| view-details | item: GenericListItem | 查看详情 |

## 类型定义

### GenericListItem
```typescript
interface GenericListItem {
  id: string
  symbol: string
  name: string
  market?: string
  [key: string]: any
}
```

### ColumnConfig
```typescript
interface ColumnConfig {
  key: string
  label: string
  width?: string | number
  sortable?: boolean
  formatter?: (value: any, row: GenericListItem) => string
}