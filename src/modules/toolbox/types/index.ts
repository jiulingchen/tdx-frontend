/**
 * 工具箱类型定义统一导出
 */

// 数据质量相关类型
export interface IntegrityMetric { 
  key: string
  value: number 
}

export interface LogItem { 
  time: string
  level: 'INFO' | 'WARN' | 'ERROR'
  message: string
  source?: string 
}

export interface DataQuality { 
  date: string
  missing: number
  duplicate: number
  invalid: number
  total: number 
}

export interface ErrorTrendItem {
  date: string
  count: number
  level: string
}

export interface SystemMetric {
  name: string
  value: number
  unit: string
}

export interface SystemMetricsDetail {
  timestamp: string
  system: {
    cpu: {
      usage_percent: number
      count: number
      frequency: number
    }
    memory: {
      total: number
      available: number
      used: number
      usage_percent: number
    }
    disk: {
      total: number
      used: number
      free: number
      usage_percent: number
    }
    platform: {
      system: string
      release: string
      machine: string
      processor: string
    }
  }
  cache: {
    hit_count: number
    miss_count: number
    total_requests: number
    hit_rate_percent: number
    note?: string
  }
  performance: {
    total_operations: number
    success_rate: number
    average_duration: number
    operations: Record<string, any>
  }
  service: {
    status: string
    uptime_seconds: number
    process_id: number
    cpu_percent: number
    memory_percent: number
    version: string
  }
}

export interface TradingDay {
  date: string
  isTradingDay: boolean
  market: string
}

export interface TradingCalendarMonth {
  month: number
  month_name: string
  trading_days: number
  weekends: number
  holidays: number
}

export interface TradingCalendarData {
  year: number
  total_trading_days: number
  months: TradingCalendarMonth[]
}

export interface MarketStatus {
  status: string
  message: string
  timestamp: string
  details: {
    is_trading_day: boolean
    is_weekend: boolean
    current_time: string
    trading_session: string
    shanghai: {
      is_open: boolean
      trading_session: string
      next_open?: string
    }
    shenzhen: {
      is_open: boolean
      trading_session: string
      next_open?: string
    }
    server_time: string
  }
}

export interface DataStatistic {
  category: string
  count: number
  lastUpdate: string
}

export interface DataStatisticsDetail {
  symbol: string
  market: string
  category: string
  period: string
  timestamp: string
  statistics: {
    price: {
      open: {
        count: number
        mean: number
        median: number
        std: number
        min: number
        max: number
        q25: number
        q75: number
      }
      high: {
        count: number
        mean: number
        median: number
        std: number
        min: number
        max: number
        q25: number
        q75: number
      }
      low: {
        count: number
        mean: number
        median: number
        std: number
        min: number
        max: number
        q25: number
        q75: number
      }
      close: {
        count: number
        mean: number
        median: number
        std: number
        min: number
        max: number
        q25: number
        q75: number
      }
    }
    volume: {
      count: number
      mean: number
      median: number
      std: number
      min: number
      max: number
      q25: number
      q75: number
    }
    amount: {
      count: number
      mean: number
      median: number
      std: number
      min: number
      max: number
      q25: number
      q75: number
    }
  }
  summary: {
    total_bars: number
    date_range: {
      start: string
      end: string
    }
    price_range: {
      lowest: number
      highest: number
      range: number
      range_percent: number
    }
    volume_summary: {
      total_volume: number
      average_volume: number
      max_volume: number
      min_volume: number
    }
  }
}

export interface DataQualityDetail {
  symbol: string
  market: string
  category: string
  timestamp: string
  quote_quality: {
    has_nulls: boolean
    null_count: number
    null_percentage: number
    data_completeness: number
    fields_quality: Record<string, {
      has_null: boolean
      value: any
      null_info: {
        null_count: number
        null_percentage: number
      }
    }>
    suggestions: string[]
  }
  bars_quality: {
    has_nulls: boolean
    null_count: number
    null_percentage: number
    data_completeness: number
    bars_count: number
    fields_quality: Record<string, {
      null_count: number
      null_percentage: number
      has_nulls: boolean
      data_count: number
      statistics: {
        count: number
        mean: number
        std: number
        min: number
        max: number
        median: number
      }
    }>
    suggestions: string[]
  }
  overall_quality: {
    score: number
    level: string
    quote_score: number
    bars_score: number
    issues: string[]
    recommendations: string[]
  }
}

// 导出接口类型
export type { IToolboxApi } from './toolboxApi.interface'
export type { IChartInstance, IChartRenderer } from './chartRenderer.interface'

