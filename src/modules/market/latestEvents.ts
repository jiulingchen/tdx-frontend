export interface LatestEventsProps {
  data: {
    title?: string
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
}

export function useLatestEvents(_props: LatestEventsProps) {
  // 这个组件主要是模板和样式，没有复杂的逻辑需要抽离
  return {}
}