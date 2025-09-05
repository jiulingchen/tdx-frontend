export interface CacheOptions {
  ttlMs?: number
  maxSize?: number
  namespace?: string
}

interface CacheEntry<T> {
  value: T
  expireAt: number
}

export class SimpleCache {
  private store = new Map<string, CacheEntry<any>>()
  private ttlMs: number
  private maxSize: number
  private ns: string

  constructor(options: CacheOptions = {}) {
    this.ttlMs = options.ttlMs ?? 60_000
    this.maxSize = options.maxSize ?? 500
    this.ns = options.namespace ?? 'default'
  }

  private key(raw: any): string {
    const s = typeof raw === 'string' ? raw : JSON.stringify(raw)
    return `${this.ns}:${s}`
  }

  get<T>(k: any): T | undefined {
    const key = this.key(k)
    const e = this.store.get(key)
    if (!e) return undefined
    if (e.expireAt < Date.now()) {
      this.store.delete(key)
      return undefined
    }
    return e.value as T
  }

  set<T>(k: any, v: T, ttlMs?: number): void {
    const key = this.key(k)
    if (this.store.size >= this.maxSize) {
      const it = this.store.keys().next()
      if (!it.done) this.store.delete(it.value)
    }
    this.store.set(key, { value: v, expireAt: Date.now() + (ttlMs ?? this.ttlMs) })
  }

  has(k: any): boolean {
    return this.get(k) !== undefined
  }

  delete(k: any): void {
    this.store.delete(this.key(k))
  }

  clear(): void {
    this.store.clear()
  }
}

export const marketCache = new SimpleCache({ namespace: 'market', ttlMs: 30_000 })
export const factorCache = new SimpleCache({ namespace: 'factor', ttlMs: 60_000 })
