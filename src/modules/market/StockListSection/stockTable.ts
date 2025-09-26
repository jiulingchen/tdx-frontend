export interface StockTableProps {
  items?: any[]
  loading?: boolean
}

export function useStockTable(props: StockTableProps, emit: any) {
  const tableRowClassName = (row: any) => {
    return row.rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
  }

  const onViewDetails = (stock: any) => {
    emit('view-details', stock)
  }

  return {
    tableRowClassName,
    onViewDetails
  }
}