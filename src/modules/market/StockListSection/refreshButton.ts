export interface RefreshButtonProps {
  text?: string
}

export function useRefreshButton(props: RefreshButtonProps, emit: any) {
  const onClick = () => {
    emit('click')
  }

  return {
    onClick,
    text: props.text
  }
}