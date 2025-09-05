import { describe, it, expect } from 'vitest'
import { useTable } from '../useTable'

describe('useTable', () => {
  it('updates pagination', async () => {
    const table = useTable<{ id: number }>({
      initialPageSize: 20,
      loader: async ({ page, pageSize }) => ({ items: Array.from({ length: pageSize }).map((_, i) => ({ id: (page-1)*pageSize + i })), total: 123 })
    })

    expect(table.state.page).toBe(1)
    expect(table.state.pageSize).toBe(20)
    await table.load()
    table.setPage(3)
    await table.load()
    table.setPageSize(10)
    await table.load()
    expect(table.state.page).toBe(1)
    table.setPage(2)
    table.setPageSize(5)
    expect(table.state.page).toBe(1)
    expect(table.state.total).toBe(123)
  })
}) 