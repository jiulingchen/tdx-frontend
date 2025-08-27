export interface CacheEntry<V> { value: V; expireAt: number }

export class TTLCache<K, V> {
  private store = new Map<K, CacheEntry<V>>()
  constructor(private ttlMs: number, private maxSize = 100) {}

  get(key: K): V | undefined {
    const entry = this.store.get(key)
    if (!entry) return undefined
    if (entry.expireAt < Date.now()) {
      this.store.delete(key)
      return undefined
    }
    // LRU: re-insert to mark recently used
    this.store.delete(key)
    this.store.set(key, entry)
    return entry.value
  }

  set(key: K, value: V): void {
    if (this.store.size >= this.maxSize) {
      // evict least-recently-used (first inserted)
      const firstKey = this.store.keys().next().value
      if (firstKey !== undefined) this.store.delete(firstKey)
    }
    this.store.set(key, { value, expireAt: Date.now() + this.ttlMs })
  }

  has(key: K): boolean {
    return this.get(key) !== undefined
  }

  delete(key: K): void { this.store.delete(key) }
  clear(): void { this.store.clear() }
}

export const defaultCache = new TTLCache<string, any>(30_000, 200)
