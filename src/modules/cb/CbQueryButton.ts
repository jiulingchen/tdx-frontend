import { ElMessage } from 'element-plus'

export interface Props {
  loading?: boolean
  disabled?: boolean
  text?: string
}

export interface Emits {
  (e: 'click'): void
}

export const defaultProps = {
  loading: false,
  disabled: false,
  text: '查询报价'
}

export const useQueryButton = (props: Props, emit: (e: any) => void) => {
  const handleClick = () => {
    if (props.disabled) {
      ElMessage.warning('请先输入有效的可转债代码或名称')
      return
    }
    
    emit('click')
  }

  return {
    handleClick
  }
}