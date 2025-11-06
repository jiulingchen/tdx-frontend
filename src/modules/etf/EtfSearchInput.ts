import { ref, watch } from 'vue'

export interface Props {
  modelValue?: string
  market?: 'SH' | 'SZ'
  placeholder?: string
}

export interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'select', item: any): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}

export const useEtfSearchInput = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 本地响应式状态
  const localQuerySymbol = ref(props.modelValue || '')

  // 监听props变化
  watch(() => props.modelValue, (newVal) => {
    localQuerySymbol.value = newVal || ''
  }, { immediate: true })

  // 方法
  const onEtfSelect = (item: any) => {
    // 只有当选择了有效的ETF项目时才处理
    if (item && item.symbol && item.market) {
      localQuerySymbol.value = item.symbol
      emit('update:modelValue', item.symbol)
      emit('select', item)
      
      // 自动触发change事件
      emit('change', item.symbol)
    } else {
      // 如果没有选择有效项，清空输入
      localQuerySymbol.value = ''
      emit('update:modelValue', '')
      emit('clear')
    }
  }

  return {
    localQuerySymbol,
    onEtfSelect
  }
}