import { defineStore } from 'pinia'

export interface BacktestConfigPayload {
  date_range: { start: string; end: string }
  symbols: string[]
  params: Record<string, any>
}

export interface EquityPoint { t: string; equity: number; dd: number }
export interface Trade { ret: number; win: boolean }

export interface BacktestResultPayload {
  equity: EquityPoint[]
  trades: Trade[]
  metrics: { winRate: number; maxDD: number; annReturn: number; sharpe: number }
}

export const useBacktestStore = defineStore('backtest', {
  state: () => ({
    config: null as BacktestConfigPayload | null,
    result: null as BacktestResultPayload | null,
  }),
  actions: {
    async runBacktest(cfg: BacktestConfigPayload) {
      this.config = cfg
      // Mock generation; integrate backend later
      const days = 180
      const startMs = new Date(cfg.date_range.start || '2024-01-01').getTime() || Date.now() - days*86400000
      const equity: EquityPoint[] = []
      let eq = 100
      let peak = 100
      for (let i = 0; i < days; i++) {
        const r = (Math.random() - 0.45) * 2
        eq *= 1 + r / 100
        peak = Math.max(peak, eq)
        const dd = (eq - peak) / peak
        const t = new Date(startMs + i * 86400000).toISOString().slice(0, 10)
        equity.push({ t, equity: Number(eq.toFixed(2)), dd: Number(dd.toFixed(4)) })
      }
      const trades: Trade[] = Array.from({ length: 200 }, () => {
        const r = (Math.random() - 0.4) * 0.1
        return { ret: Number(r.toFixed(4)), win: r > 0 }
      })
      const winRate = trades.filter(t => t.win).length / trades.length
      const rets = equity.slice(1).map((p, i) => (p.equity / equity[i].equity) - 1)
      const mean = rets.reduce((s, v) => s + v, 0) / (rets.length || 1)
      const std = Math.sqrt(rets.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (rets.length || 1))
      const sharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0
      const minDD = Math.min(...equity.map(e => e.dd))
      const ann = Math.pow(1 + mean, Math.min(rets.length, 252)) - 1
      this.result = {
        equity,
        trades,
        metrics: {
          winRate: Number((winRate * 100).toFixed(2)),
          maxDD: Number((-minDD * 100).toFixed(2)),
          annReturn: Number((ann * 100).toFixed(2)),
          sharpe: Number(sharpe.toFixed(2)),
        }
      }
    }
  }
}) 