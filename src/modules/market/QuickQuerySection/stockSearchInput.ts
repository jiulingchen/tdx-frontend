import { ref, watch } from 'vue'

export interface StockSearchInputProps {
  modelValue?: string
  market?: 'SH' | 'SZ'
  placeholder?: string
}

export function useStockSearchInput(props: StockSearchInputProps, emit: any) {
  const localQuerySymbol = ref<string>(props.modelValue || '')

  // 监听props变化，同步到本地状态
  watch(() => props.modelValue, (newValue) => {
    if (newValue !== undefined) {
      localQuerySymbol.value = newValue || ''
    }
  }, { immediate: true })

  const onStockSelect = (item: any) => {
    if (item) {
      localQuerySymbol.value = item.symbol
      emit('update:modelValue', item.symbol)
    }
    emit('select', item)
  }

  const onInputChange = (value: string) => {
    emit('change', value)
  }

  const onClear = () => {
    localQuerySymbol.value = ''
    emit('update:modelValue', '')
    emit('clear')
  }

  // 监听本地状态变化，同步到父组件
  watch(localQuerySymbol, (newValue) => {
    emit('update:modelValue', newValue || '')
  })

  return {
    localQuerySymbol,
    onStockSelect,
    onInputChange,
    onClear
  }
}