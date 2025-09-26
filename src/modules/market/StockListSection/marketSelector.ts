import { ref, watch } from 'vue'

export interface MarketSelectorProps {
  modelValue?: 'SH' | 'SZ'
}

export function useMarketSelector(props: MarketSelectorProps, emit: any) {
  const localMarket = ref<'SH' | 'SZ'>(props.modelValue || 'SZ')

  watch(() => props.modelValue, (newValue) => {
    if (newValue) {
      localMarket.value = newValue
    }
  })

  const onChange = (value: 'SH' | 'SZ') => {
    emit('update:modelValue', value)
    emit('change', value)
  }

  return {
    localMarket,
    onChange
  }
}