import { ref, watch } from 'vue'

export interface StockSearchProps {
  modelValue?: string
  placeholder?: string
  loading?: boolean
}

export function useStockSearch(props: StockSearchProps, emit: any) {
  const localKeyword = ref<string>(props.modelValue || '')

  watch(() => props.modelValue, (newValue) => {
    if (newValue !== undefined) {
      localKeyword.value = newValue
    }
  })

  watch(localKeyword, (newValue) => {
    emit('update:modelValue', newValue)
  })

  const onSearch = () => {
    emit('search', localKeyword.value)
  }

  return {
    localKeyword,
    onSearch
  }
}