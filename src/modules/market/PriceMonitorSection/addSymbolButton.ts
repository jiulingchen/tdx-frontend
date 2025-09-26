export interface AddSymbolButtonProps {
  text?: string
}

export function useAddSymbolButton(props: AddSymbolButtonProps, emit: any) {
  const onClick = () => {
    emit('click')
  }

  return {
    onClick
  }
}