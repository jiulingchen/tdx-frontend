interface QuickItem {
  symbol: string
  market: 'SH' | 'SZ'
  name: string
}

export interface QuickActionsProps {
  quickItems?: QuickItem[]
}

export function useQuickActions(_props: QuickActionsProps, emit: any) {
  const onQuickSelect = (symbol: string, market: 'SH' | 'SZ') => {
    emit('quick-select', symbol, market)
  }

  return {
    onQuickSelect
  }
}