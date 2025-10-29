import type { SubjectChange } from '@/modules/market/utils/financialDataParser'

export interface SubjectChangesProps {
  loading?: boolean
  changes?: SubjectChange[]
}

export function useSubjectChanges(props: SubjectChangesProps) {
  const getChangeType = (type: string) => {
    switch (type) {
      case '新增': return 'success'
      case '删除': return 'danger'
      case '修改': return 'warning'
      default: return 'info'
    }
  }

  return {
    getChangeType
  }
}
