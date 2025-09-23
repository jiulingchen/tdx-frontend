export interface PollerOptions {
  intervalMs?: number
  jitterMs?: number
  runOnStart?: boolean
  visibilityPause?: boolean
  maxRetries?: number
  retryDelay?: number
}

export class Poller {
  private timer: any = null
  private readonly fn: () => Promise<void> | void
  private readonly options: Required<PollerOptions>
  private onVisibilityChange?: () => void
  private retryCount: number = 0

  constructor(fn: () => Promise<void> | void, options: PollerOptions = {}) {
    this.fn = fn
    this.options = {
      intervalMs: options.intervalMs ?? 5000,
      jitterMs: options.jitterMs ?? 500,
      runOnStart: options.runOnStart ?? true,
      visibilityPause: options.visibilityPause ?? true,
      maxRetries: options.maxRetries ?? 0,
      retryDelay: options.retryDelay ?? 1000,
    }
  }

  private nextDelay(): number {
    const { intervalMs, jitterMs } = this.options
    const jitter = Math.floor(Math.random() * jitterMs)
    return intervalMs + jitter
  }

  start() {
    if (this.timer) return
    if (this.options.runOnStart) void this.fn()
    const tick = () => {
      void Promise.resolve(this.fn())
        .then(() => {
          // 成功执行，重置重试计数
          this.retryCount = 0
          this.timer = setTimeout(tick, this.nextDelay())
        })
        .catch((error) => {
          // 执行失败，检查是否需要重试
          if (this.retryCount < this.options.maxRetries) {
            this.retryCount++
            // console.warn(`Poller retry ${this.retryCount}/${this.options.maxRetries} after error:`, error)
            // 使用重试延迟
            this.timer = setTimeout(tick, this.options.retryDelay)
          } else {
            // 超过最大重试次数，使用正常间隔
            this.retryCount = 0
            this.timer = setTimeout(tick, this.nextDelay())
          }
        })
    }
    this.timer = setTimeout(tick, this.nextDelay())

    if (this.options.visibilityPause && typeof document !== 'undefined') {
      this.onVisibilityChange = () => {
        if (document.hidden) {
          this.stop()
        } else if (!this.timer) {
          this.start()
        }
      }
      document.addEventListener('visibilitychange', this.onVisibilityChange)
    }
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    if (this.onVisibilityChange) {
      document.removeEventListener('visibilitychange', this.onVisibilityChange)
      this.onVisibilityChange = undefined
    }
  }

  dispose() {
    this.stop()
    if (this.onVisibilityChange) {
      document.removeEventListener('visibilitychange', this.onVisibilityChange)
      this.onVisibilityChange = undefined
    }
  }
} 