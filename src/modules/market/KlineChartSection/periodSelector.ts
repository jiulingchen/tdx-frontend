import { ref, watch } from 'vue'

export interface PeriodSelectorProps {
  modelValue?: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'
}

export function usePeriodSelector(props: PeriodSelectorProps, emit: any) {
  const localKCategory = ref<'1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month'>(props.modelValue || 'day')

  watch(() => props.modelValue, (newValue) => {
    if (newValue) {
      localKCategory.value = newValue
    }
  })

  const onCategoryChange = (value: '1m' | '5m' | '15m' | '30m' | '60m' | 'day' | 'week' | 'month') => {
    emit('update:modelValue', value)
    emit('change', value)
  }

  return {
    localKCategory,
    onCategoryChange
  }
}