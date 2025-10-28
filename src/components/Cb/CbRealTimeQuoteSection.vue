<template>
  <RealTimeQuoteSection
    v-if="quoteData"
    :symbol="quoteData.symbol"
    :market="quoteData.market"
    :quote="quoteData"
    :auto-refresh-interval="5000"
    :price-decimals="3"
    :fetch-data="fetchCbQuote"
    @close="onClose"
    @update:quote="onQuoteUpdate"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { RealTimeQuoteSection } from '@/components/Common/RealTimeQuote'
import { fetchCbQuote } from '@/components/Common/RealTimeQuote/adapters/cbAdapter'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'
import type { RealTimeQuoteData } from '@/components/Common/RealTimeQuote/types'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  quote?: ConvertibleBondQuote
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const quoteData = ref<ConvertibleBondQuote | null>(null)

// 如果传入了报价数据，直接使用
if (props.quote) {
  quoteData.value = props.quote
}

const onQuoteUpdate = (quote: RealTimeQuoteData) => {
  // 将 RealTimeQuoteData 转换为 ConvertibleBondQuote
  // 由于 ConvertibleBondQuote 扩展了 RealTimeQuoteData，可以直接使用
  // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
  if (quoteData.value) {
    Object.assign(quoteData.value, quote)
  } else {
    quoteData.value = quote as ConvertibleBondQuote
  }
}

const onClose = () => {
  emit('close')
}

// 监听报价数据变化
watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
    if (quoteData.value) {
      Object.assign(quoteData.value, newQuote)
    } else {
      quoteData.value = newQuote
    }
  }
}, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';
</style>