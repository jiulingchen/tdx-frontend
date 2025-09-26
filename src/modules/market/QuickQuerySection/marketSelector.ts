import { ref, watch } from 'vue'

export interface MarketSelectorProps {
  modelValue?: 'SH' | 'SZ'
}

export function useMarketSelector(props: MarketSelectorProps, emit: any) {
  const localQueryMarket = ref<'SH' | 'SZ'>(props.modelValue || 'SZ')

  // 监听props变化，同步到本地状态
  watch(() => props.modelValue, (newValue) => {
    if (newValue) {
      localQueryMarket.value = newValue
    }
  }, { immediate: true })

  const onMarketChange = (value: string) => {
    const marketValue = value as 'SH' | 'SZ'
    emit('update:modelValue', marketValue)
    emit('change', marketValue)
  }

  return {
    localQueryMarket,
    onMarketChange
  }
}