# 机构持股明细组件

## 概述

机构持股明细组件用于解析和展示上市公司的机构持股数据，支持多个时期的对比查看。

## 功能特性

- 📊 解析机构持股明细数据
- 📅 支持多个时期数据对比
- 🏷️ 股东性质标签分类显示
- 📈 持股变动情况可视化
- 📱 响应式设计，支持移动端
- 🔄 数据刷新功能

## 组件结构

### 文件组织

```
src/
├── modules/market/
│   ├── types/
│   │   └── institutionalHoldingsTypes.ts    # 类型定义
│   └── parsers/
│       └── institutionalHoldingsParser.ts   # 数据解析器
└── components/Market/
    └── InstitutionalHoldingsSection.vue      # 主组件
```

### 类型定义

```typescript
// 机构持股信息
interface InstitutionalHolding {
  name: string;           // 股东名称
  shares: string;        // 持股数量(股)
  circulatingRatio: string; // 占流通股比(%)
  type: string;          // 股东性质
  change: string;        // 增减情况(股)
}

// 机构持股明细数据
interface InstitutionalHoldingsData {
  endDate: string;       // 截止日期
  holdings: InstitutionalHolding[]; // 机构持股列表
  totalShares?: string;  // 总持股数
  totalCirculatingRatio?: string; // 总流通股比
}
```

## 使用方法

### 基本用法

```vue
<template>
  <InstitutionalHoldingsSection
    symbol="000001"
    market="SZ"
    :limit="30"
    :show-multiple-periods="true"
  />
</template>

<script setup>
import InstitutionalHoldingsSection from '@/components/Market/InstitutionalHoldingsSection.vue'
</script>
```

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| symbol | string | - | 股票代码（必填） |
| market | 'SH' \| 'SZ' | - | 市场（必填） |
| limit | number | 30 | 数据限制 |
| show-multiple-periods | boolean | true | 是否显示多个时期 |

### 数据格式

组件接受以下格式的原始数据：

```
【4.机构持股明细】(前30)
截止日期: 2025-06-30
┌────────────────────────────┬───────┬───────┬──────┬───────┐
｜                        股东名称                        ｜  持股数(股)  ｜ 占流通股比(%)｜  股东性质  ｜ 增减情况(股) ｜
├────────────────────────────┼───────┼───────┼──────┼───────┤
｜中国平安保险（集团）股份有限公司－集团本级－自有资金    ｜     96.1854亿｜        49.57%｜    保险理财｜          不变｜
...
└────────────────────────────┴───────┴───────┴──────┴───────┘
```

## API集成

### API服务

```typescript
import { MarketApiService } from '@/modules/market'

// 获取机构持股明细数据
const data = await MarketApiService.institutionalHoldings.getInstitutionalHoldings({
  symbol: '000001',
  market: 'SZ',
  limit: 30
})
```

### 数据解析

```typescript
import { parseInstitutionalHoldingsData } from '@/modules/market/parsers/institutionalHoldingsParser'

// 解析原始数据
const parsedData = parseInstitutionalHoldingsData(rawContent)
```

## 样式定制

组件使用Element Plus的样式系统，支持以下CSS变量定制：

```css
.institutional-holdings-section {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
  --info-color: #909399;
}
```

## 响应式支持

组件支持以下断点的响应式布局：

- 桌面端：> 768px
- 平板端：768px - 1024px  
- 移动端：< 768px

## 注意事项

1. 确保传入的原始数据格式正确
2. 股东名称可能包含换行符，解析器会自动处理
3. 持股数量和比例的单位需要统一（建议后端处理）
4. 组件依赖Element Plus，确保项目中已安装

## 示例

参考上面的基本用法示例来使用组件。
