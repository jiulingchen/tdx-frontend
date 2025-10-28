<template>
  <el-table
    :data="items"
    v-loading="loading"
    stripe
    class="stock-table"
    @row-click="viewDetails"
  >
    <template v-for="column in computedColumns" :key="column.key">
      <el-table-column 
        :prop="column.key" 
        :label="column.label" 
        :width="column.width"
        :min-width="column.minWidth"
        :align="column.align || 'left'"
        :sortable="column.sortable"
      >
        <template #default="{ row }">
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-if="column.formatter"
          >
            {{ column.formatter(row[column.key], row) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'changePercent'"
          >
            {{ formatChangePercent(row) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'changeAmount'"
          >
            {{ formatChangeAmount(row) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'volume'"
          >
            {{ formatVolume(row[column.key]) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'turnover'"
          >
            {{ formatTurnover(row[column.key]) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'conversionPremium'"
          >
            {{ formatConversionPremium(row[column.key]) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'bondYield'"
          >
            {{ formatBondYield(row[column.key]) }}
          </span>
          <span 
            :class="getColumnClass(column, row[column.key], row)"
            v-else-if="column.key === 'lastPrice'"
          >
            {{ formatPrice(row[column.key]) }}
          </span>
          <span v-else>{{ row[column.key] }}</span>
        </template>
      </el-table-column>
    </template>
  </el-table>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GenericItem } from '@/components/Common/GenericList/types'

interface StockItem {
  symbol: string
  name: string
  lastPrice?: number
  changePercent?: number
  volume?: number
  turnover?: number
  conversionPremium?: number
  bondYield?: number
  [key: string]: any
}

interface ColumnConfig {
  key: string
  label: string
  width?: string | number
  minWidth?: string | number
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  className?: string | ((value: any, row: any) => string)
  formatter?: (value: any, row: any) => string
}

const props = withDefaults(defineProps<{
  items?: (StockItem | GenericItem)[]
  loading?: boolean
  columns?: string[] | ColumnConfig[]
}>(), {
  items: () => [],
  loading: false,
  columns: () => ['symbol', 'name']
})

const emit = defineEmits<{
  (e: 'view-details', item: StockItem | GenericItem): void
}>()

// 计算列配置
const computedColumns = computed<ColumnConfig[]>(() => {
  // 如果是字符串数组，使用默认配置
  if (Array.isArray(props.columns) && typeof props.columns[0] === 'string') {
    return (props.columns as string[]).map(key => ({
      key,
      label: getDefaultLabel(key),
      width: getDefaultWidth(key)
    }))
  }
  
  // 如果是ColumnConfig数组，直接使用
  if (Array.isArray(props.columns) && props.columns.length > 0 && typeof props.columns[0] === 'object') {
    return props.columns as ColumnConfig[]
  }
  
  // 默认列
  return [
    { key: 'symbol', label: '代码', width: '80' },
    { key: 'name', label: '名称', width: '120' }
  ]
})

// 获取默认标签
const getDefaultLabel = (key: string): string => {
  const labels: Record<string, string> = {
    symbol: '代码',
    name: '名称',
    lastPrice: '最新价',
    changeAmount: '涨跌额',
    changePercent: '涨跌幅',
    volume: '成交量',
    turnover: '成交额',
    conversionPremium: '转股溢价率',
    bondYield: '债券收益率'
  }
  return labels[key] || key
}

// 获取默认宽度
const getDefaultWidth = (key: string): string => {
  const widths: Record<string, string> = {
    symbol: '80',
    name: '120',
    lastPrice: '100',
    changeAmount: '100',
    changePercent: '100',
    volume: '120',
    turnover: '120',
    conversionPremium: '120',
    bondYield: '120'
  }
  return widths[key] || '100'
}

// 获取价格变化类
const getPriceChangeClass = (row: any) => {
  const changePercent = row.changePercent !== undefined ? row.changePercent : row.change
  return changePercent > 0 ? 'positive' : changePercent < 0 ? 'negative' : ''
}

// 格式化价格
const formatPrice = (price: number) => {
  return price !== undefined ? price.toFixed(2) : '--'
}

// 格式化涨跌幅
const formatChangePercent = (row: any) => {
  const changePercent = row.changePercent
  if (changePercent === undefined) return '--'
  const sign = changePercent > 0 ? '+' : ''
  return `${sign}${changePercent.toFixed(2)}%`
}

// 根据最新价和涨跌幅计算涨跌额
const formatChangeAmount = (row: any) => {
  const lastPrice = row.lastPrice
  const changePercent = row.changePercent
  if (lastPrice === undefined || changePercent === undefined) return '--'
  // 根据公式计算涨跌额
  const change = (lastPrice * changePercent) / 100
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
}

// 格式化成交量
const formatVolume = (volume: number) => {
  if (volume === undefined) return '--'
  if (volume >= 100000000) {
    return `${(volume / 100000000).toFixed(2)}亿`
  } else if (volume >= 10000) {
    return `${(volume / 10000).toFixed(2)}万`
  }
  return volume.toString()
}

// 格式化成交额
const formatTurnover = (turnover: number) => {
  if (turnover === undefined) return '--'
  if (turnover >= 100000000) {
    return `${(turnover / 100000000).toFixed(3)}亿`
  } else if (turnover >= 10000) {
    return `${(turnover / 10000).toFixed(3)}万`
  }
  return turnover.toFixed(3)
}

// 格式化转股溢价率
const formatConversionPremium = (premium: number) => {
  if (premium === undefined) return '--'
  const sign = premium > 0 ? '+' : ''
  return `${sign}${premium.toFixed(2)}%`
}

// 格式化债券收益率
const formatBondYield = (yieldValue: number) => {
  if (yieldValue === undefined) return '--'
  return `${yieldValue.toFixed(2)}%`
}

// 获取列的类名
const getColumnClass = (column: ColumnConfig, value: any, row: any) => {
  if (column.className) {
    if (typeof column.className === 'function') {
      return column.className(value, row)
    }
    return column.className
  }
  return getPriceChangeClass(row)
}

const viewDetails = (item: StockItem | GenericItem) => {
  emit('view-details', item)
}
</script>