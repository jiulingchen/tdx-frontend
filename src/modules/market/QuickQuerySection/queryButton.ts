export interface QueryButtonProps {
  loading?: boolean
  disabled?: boolean
  text?: string
}

export function useQueryButton(props: QueryButtonProps, emit: any) {
  const handleClick = () => {
    if (!props.disabled) {
      emit('click')
    }
  }

  return {
    handleClick
  }
}