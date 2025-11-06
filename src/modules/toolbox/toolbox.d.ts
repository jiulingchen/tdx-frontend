import {defineStore} from 'pinia'

export interface ToolboxState {
  health: any
  loading: boolean
  error: string | null
}

export interface SystemMetric {
  name: string
  value: number
  unit: string
}

export interface TradingDay {
  date: string
  isTradingDay: boolean
  market: string
}

export interface MarketStatus {
  market: string
  status: string
  lastUpdate: string
}

export interface DataStatistic {
  category: string
  count: number
  lastUpdate: string
}

export const useToolboxStore: import("pinia").StoreDefinition<"toolbox", ToolboxState, {}, {
    fetchHealth(): Promise<void>;
}>