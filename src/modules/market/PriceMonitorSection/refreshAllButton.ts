export interface RefreshAllButtonProps {
  loading?: boolean
  text?: string
}

export function useRefreshAllButton(props: RefreshAllButtonProps, emit: any) {
  const onClick = () => {
    emit('click')
  }

  return {
    onClick
  }
}