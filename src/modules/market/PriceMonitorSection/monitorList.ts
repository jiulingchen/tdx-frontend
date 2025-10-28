interface MonitoredSymbol {
  symbol: string
  market: 'SH' | 'SZ'
}

export interface MonitorListProps {
  monitoredSymbols?: MonitoredSymbol[]
  autoRefreshInterval?: number
}

export function useMonitorList(_props: MonitorListProps, emit: any) {
  const onAddSymbol = () => {
    emit('add-symbol')
  }

  const onRemoveSymbol = (symbol: string) => {
    emit('remove-symbol', symbol)
  }

  return {
    onAddSymbol,
    onRemoveSymbol
  }
}