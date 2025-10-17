import { ref, watch } from 'vue'

export interface CbSearchInputProps {
  modelValue?: string
  market?: 'SH' | 'SZ' | 'ALL'
  placeholder?: string
}

export function useCbSearchInput(props: CbSearchInputProps, emit: any) {
  // 确保modelValue是字符串类型
  const modelValue = typeof props.modelValue === 'string' ? props.modelValue : '';
  const localQuerySymbol = ref<string>(modelValue || '')

  // 监听props变化，同步到本地状态
  watch(() => props.modelValue, (newValue) => {
    // 确保newValue是字符串类型
    const value = typeof newValue === 'string' ? newValue : '';
    if (value !== undefined) {
      localQuerySymbol.value = value || ''
    }
  }, { immediate: true })

  const onCbSelect = (item: any) => {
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
    onCbSelect,
    onInputChange,
    onClear
  }
}