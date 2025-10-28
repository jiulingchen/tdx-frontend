export interface PaginationProps {
  page?: number
  pageSize?: number
  total?: number
}

export function usePagination(_props: PaginationProps, emit: any) {
  const onPageChange = (page: number) => {
    emit('page-change', page)
  }

  const onSizeChange = (size: number) => {
    emit('size-change', size)
  }

  return {
    onPageChange,
    onSizeChange
  }
}